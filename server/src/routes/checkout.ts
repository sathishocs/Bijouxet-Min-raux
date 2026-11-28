import { Router } from 'express';
import type { Request, Response } from 'express';
import type { PoolClient } from 'pg';
import Stripe from 'stripe';
import { z } from 'zod';
import { config, SHIPPING, EUROPE_COUNTRIES, shippingCost, type ShippingMethod } from '../config.js';
import { query, tx } from '../db.js';
import { getUser } from '../auth.js';
import { evaluateCoupon } from '../coupons.js';
import type { CouponRow } from '../coupons.js';

export const stripe = config.stripeSecretKey ? new Stripe(config.stripeSecretKey) : null;
export const checkout = Router();

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const addressSchema = z.object({
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().default(''),
  postalCode: z.string().trim().min(3).max(12),
  city: z.string().trim().min(2).max(100),
  country: z.string().trim().length(2).toUpperCase(),
});

const checkoutSchema = z.object({
  items: z
    .array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(20) }))
    .min(1)
    .max(50),
  email: z.email().max(200),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(30).optional().default(''),
  shippingMethod: z.enum(['colissimo', 'europe', 'pickup']),
  pickupStoreId: z.number().int().positive().optional(),
  address: addressSchema.optional(),
  paymentMethod: z.enum(['card', 'store']),
  note: z.string().trim().max(500).optional().default(''),
  couponCode: z.string().trim().max(40).optional(),
});

// ---- order state helpers -------------------------------------------------

async function restock(client: PoolClient, orderId: string) {
  await client.query(
    `update products p set stock = p.stock + oi.quantity
     from order_items oi where oi.order_id = $1 and oi.product_id = p.id`,
    [orderId],
  );
}

/** Cancel a still-pending order and put its reserved stock back. Idempotent. */
export async function cancelPendingOrder(orderId: string) {
  await tx(async (c) => {
    const { rows } = await c.query(
      `update orders set status = 'cancelled' where id = $1 and status = 'pending' returning id`,
      [orderId],
    );
    if (rows[0]) {
      await restock(c, orderId);
      await c.query(`update coupons set used_count = greatest(used_count - 1, 0) where code = (select coupon_code from orders where id = $1)`, [orderId]);
    }
  });
}

/** Mark a card order as paid. Idempotent. */
export async function markOrderPaid(orderId: string) {
  await query(
    `update orders set status = 'paid', payment_status = 'paid', paid_at = now()
     where id = $1 and status = 'pending'`,
    [orderId],
  );
}

/** Release stock of card orders whose Stripe session was abandoned. */
export async function sweepStaleOrders() {
  const { rows } = await query(
    `select id, stripe_session_id from orders
     where status = 'pending' and payment_method = 'card' and created_at < now() - interval '40 minutes'`,
  );
  for (const o of rows) {
    try {
      if (stripe && o.stripe_session_id) {
        const s = await stripe.checkout.sessions.retrieve(o.stripe_session_id);
        if (s.payment_status === 'paid') { await markOrderPaid(o.id); continue; }
      }
      await cancelPendingOrder(o.id);
    } catch (e) {
      console.error('sweep failed for', o.id, e);
    }
  }
}

// ---- POST /api/checkout --------------------------------------------------

checkout.post('/checkout', async (req: Request, res: Response) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Veuillez vérifier les informations saisies', details: parsed.error.issues });
  }
  const d = parsed.data;
  const method = d.shippingMethod as ShippingMethod;

  if (method === 'pickup') {
    if (!d.pickupStoreId) throw new HttpError(400, 'Choisissez un magasin pour le retrait');
  } else {
    if (d.paymentMethod === 'store') throw new HttpError(400, 'Le paiement en magasin est réservé au retrait en magasin');
    if (!d.address) throw new HttpError(400, 'Adresse de livraison requise');
    if (method === 'colissimo' && d.address.country !== 'FR') throw new HttpError(400, 'Livraison France : le pays doit être FR');
    if (method === 'europe' && !EUROPE_COUNTRIES.includes(d.address.country)) {
      throw new HttpError(400, 'Pays de livraison non disponible. Contactez-nous pour un devis.');
    }
  }

  // merge duplicate lines
  const wanted = new Map<number, number>();
  for (const i of d.items) wanted.set(i.productId, (wanted.get(i.productId) ?? 0) + i.quantity);

  const sessionUser = await getUser(req);

  const order = await tx(async (c) => {
    if (method === 'pickup') {
      const s = await c.query('select 1 from stores where id = $1', [d.pickupStoreId]);
      if (!s.rows[0]) throw new HttpError(400, 'Magasin introuvable');
    }
    const ids = [...wanted.keys()].sort((a, b) => a - b);
    const { rows: products } = await c.query(
      'select * from products where id = any($1) order by id for update',
      [ids],
    );
    const byId = new Map(products.map((p) => [p.id as number, p]));
    const problems: string[] = [];
    let subtotal = 0;
    for (const [id, qty] of wanted) {
      const p = byId.get(id);
      if (!p || !p.active) problems.push('Un article n’est plus disponible');
      else if (p.stock < qty) problems.push(p.stock === 0 ? `${p.name} est épuisé` : `${p.name} : plus que ${p.stock} en stock`);
      else subtotal += p.price_cents * qty;
    }
    if (problems.length) throw new HttpError(409, problems.join(' · '));

    // promo code: re-validated server-side (the client's preview is only informative)
    let discount = 0;
    let freeShipping = false;
    let appliedCode: string | null = null;
    if (d.couponCode) {
      const { rows: cr } = await c.query<CouponRow>('select * from coupons where upper(code) = upper($1) for update', [d.couponCode]);
      const r = evaluateCoupon(cr[0], subtotal, method);
      if (!r.ok) throw new HttpError(400, r.error);
      discount = r.discountCents;
      freeShipping = r.freeShipping;
      appliedCode = r.coupon.code;
      await c.query('update coupons set used_count = used_count + 1 where id = $1', [r.coupon.id]);
    }
    const shipping = freeShipping ? 0 : shippingCost(method, subtotal);
    const total = subtotal - discount + shipping;
    const isStore = d.paymentMethod === 'store';
    const { rows } = await c.query(
      `insert into orders (status, payment_method, email, first_name, last_name, phone, shipping_method,
         pickup_store_id, address, note, subtotal_cents, shipping_cents, total_cents, coupon_code, discount_cents, user_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) returning id, number`,
      [
        isStore ? 'processing' : 'pending', d.paymentMethod, d.email.toLowerCase(), d.firstName, d.lastName, d.phone,
        method, method === 'pickup' ? d.pickupStoreId : null, method === 'pickup' ? null : JSON.stringify(d.address),
        d.note, subtotal, shipping, total, appliedCode, discount, sessionUser?.id ?? null,
      ],
    );
    const orderRow = rows[0] as { id: string; number: number };
    for (const [id, qty] of wanted) {
      const p = byId.get(id)!;
      await c.query(
        `insert into order_items (order_id, product_id, name, ref, unit_price_cents, quantity, image_url)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [orderRow.id, id, p.name, p.ref, p.price_cents, qty, p.image_url],
      );
      await c.query('update products set stock = stock - $2 where id = $1', [id, qty]);
    }
    return {
      ...orderRow,
      shipping,
      discount,
      appliedCode,
      lines: [...wanted].map(([id, qty]) => ({ p: byId.get(id)!, qty })),
    };
  });

  const confirmUrl = `${config.siteUrl}/commande/confirmation?order=${order.id}`;

  if (d.paymentMethod === 'store') return res.json({ orderId: order.id, url: confirmUrl });

  // Demo mode: no Stripe key configured → mark paid instantly so the whole flow can be tested.
  if (!stripe) {
    await markOrderPaid(order.id);
    return res.json({ orderId: order.id, url: `${confirmUrl}&demo=1`, demo: true });
  }

  try {
    const stripeCoupon = order.discount > 0
      ? await stripe.coupons.create({ amount_off: order.discount, currency: 'eur', duration: 'once', name: order.appliedCode ?? 'Promo' })
      : null;
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      customer_email: d.email,
      client_reference_id: order.id,
      metadata: { orderId: order.id, number: String(order.number) },
      line_items: order.lines.map(({ p, qty }) => ({
        quantity: qty,
        price_data: {
          currency: 'eur',
          unit_amount: p.price_cents,
          product_data: {
            name: p.name,
            ...(p.image_url?.startsWith('https://') ? { images: [p.image_url] } : {}),
            metadata: { ref: p.ref },
          },
        },
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: order.shipping, currency: 'eur' },
            display_name: SHIPPING[method].label,
          },
        },
      ],
      ...(stripeCoupon ? { discounts: [{ coupon: stripeCoupon.id }] } : {}),
      success_url: confirmUrl,
      cancel_url: `${config.siteUrl}/panier?annule=1`,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    });
    await query('update orders set stripe_session_id = $2 where id = $1', [order.id, session.id]);
    return res.json({ orderId: order.id, url: session.url });
  } catch (e) {
    console.error('Stripe session error', e);
    await cancelPendingOrder(order.id);
    throw new HttpError(502, 'Le paiement est momentanément indisponible. Réessayez dans un instant.');
  }
});

// ---- GET /api/orders/:id (confirmation page) -----------------------------

checkout.get('/orders/:id', async (req, res) => {
  if (!z.uuid().safeParse(req.params.id).success) return res.status(404).json({ error: 'Commande introuvable' });
  let { rows } = await query('select * from orders where id = $1', [req.params.id]);
  let o = rows[0];
  if (!o) return res.status(404).json({ error: 'Commande introuvable' });

  // Fallback if the webhook has not arrived yet (or is not configured, e.g. local dev).
  if (o.status === 'pending' && o.payment_method === 'card' && stripe && o.stripe_session_id) {
    try {
      const s = await stripe.checkout.sessions.retrieve(o.stripe_session_id);
      if (s.payment_status === 'paid') await markOrderPaid(o.id);
      else if (s.status === 'expired') await cancelPendingOrder(o.id);
      o = (await query('select * from orders where id = $1', [o.id])).rows[0];
    } catch (e) {
      console.error('order status refresh failed', e);
    }
  }

  const [items, store] = await Promise.all([
    query('select name, ref, unit_price_cents, quantity, image_url from order_items where order_id = $1 order by id', [o.id]),
    o.pickup_store_id ? query('select name, address, postal_code, city, phone from stores where id = $1', [o.pickup_store_id]) : null,
  ]);
  const s = store?.rows[0];
  res.json({
    id: o.id,
    number: o.number,
    status: o.status,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    shippingMethod: o.shipping_method,
    firstName: o.first_name,
    subtotalCents: o.subtotal_cents,
    discountCents: o.discount_cents,
    couponCode: o.coupon_code,
    shippingCents: o.shipping_cents,
    totalCents: o.total_cents,
    pickupStore: s ? { name: s.name, address: `${s.address}, ${s.postal_code} ${s.city}`, phone: s.phone } : null,
    items: items.rows.map((i) => ({
      name: i.name, ref: i.ref, unitPriceCents: i.unit_price_cents, quantity: i.quantity, imageUrl: i.image_url,
    })),
  });
});

// ---- POST /api/webhooks/stripe (raw body, mounted before express.json) ---

export async function stripeWebhook(req: Request, res: Response) {
  if (!stripe || !config.stripeWebhookSecret) return res.status(503).send('Stripe not configured');
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'] as string, config.stripeWebhookSecret);
  } catch {
    return res.status(400).send('Invalid signature');
  }
  const session = event.data.object as Stripe.Checkout.Session;
  const orderId = session.metadata?.orderId;
  if (orderId) {
    switch (event.type) {
      case 'checkout.session.completed':
        if (session.payment_status === 'paid') await markOrderPaid(orderId);
        break;
      case 'checkout.session.async_payment_succeeded':
        await markOrderPaid(orderId);
        break;
      case 'checkout.session.async_payment_failed':
      case 'checkout.session.expired':
        await cancelPendingOrder(orderId);
        break;
    }
  }
  res.json({ received: true });
}
