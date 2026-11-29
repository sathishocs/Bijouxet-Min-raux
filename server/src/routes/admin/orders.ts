import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../../db.js';
import { parseBody, toCsv } from './util.js';

export const orders = Router();

const mapOrder = (o: any) => ({
  id: o.id, number: o.number, status: o.status, paymentMethod: o.payment_method, paymentStatus: o.payment_status,
  email: o.email, name: `${o.first_name} ${o.last_name}`.trim(), phone: o.phone, shippingMethod: o.shipping_method,
  storeName: o.store_name, address: o.address, note: o.note, subtotalCents: o.subtotal_cents, discountCents: o.discount_cents,
  couponCode: o.coupon_code, shippingCents: o.shipping_cents, totalCents: o.total_cents, createdAt: o.created_at, paidAt: o.paid_at,
  items: o.items ?? [],
});

function filters(q: Record<string, unknown>) {
  const where: string[] = [`o.status <> 'pending'`];
  const params: unknown[] = [];
  const param = (v: unknown) => { params.push(v); return `$${params.length}`; };
  if (typeof q.status === 'string' && q.status) where.push(`o.status = ${param(q.status)}`);
  if (typeof q.q === 'string' && q.q.trim()) {
    const raw = q.q.trim().replace(/^#/, '');
    const p = param(`%${raw.replace(/[%_\\]/g, '')}%`);
    where.push(`(o.number::text = ${param(raw)} or unaccent(o.first_name || ' ' || o.last_name) ilike unaccent(${p}) or o.email ilike ${p})`);
  }
  return { w: `where ${where.join(' and ')}`, params };
}

const SELECT = `select o.*, s.name as store_name,
  (select json_agg(json_build_object('name', i.name, 'quantity', i.quantity, 'unitPriceCents', i.unit_price_cents, 'ref', i.ref, 'imageUrl', i.image_url, 'productId', i.product_id) order by i.id)
   from order_items i where i.order_id = o.id) as items
  from orders o left join stores s on s.id = o.pickup_store_id`;

orders.get('/', async (req, res) => {
  const { w, params } = filters(req.query);
  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const total = await query(`select count(*)::int as n from orders o ${w}`, params);
  const rows = await query(`${SELECT} ${w} order by o.created_at desc limit ${limit} offset ${(page - 1) * limit}`, params);
  const counts = await query(`select status, count(*)::int as n from orders where status <> 'pending' group by status`);
  const n = total.rows[0].n as number;
  res.json({
    items: rows.rows.map(mapOrder), total: n, page, pages: Math.max(Math.ceil(n / limit), 1),
    counts: Object.fromEntries(counts.rows.map((r) => [r.status, r.n])),
  });
});

orders.get('/export.csv', async (req, res) => {
  const { w, params } = filters(req.query);
  const rows = await query(`${SELECT} ${w} order by o.created_at desc limit 20000`, params);
  const head = ['Numéro', 'Date', 'Statut', 'Paiement', 'Client', 'E-mail', 'Téléphone', 'Livraison', 'Adresse', 'Articles', 'Sous-total (€)', 'Remise (€)', 'Livraison (€)', 'Total (€)', 'Code promo'];
  const eur = (c: number) => (c / 100).toFixed(2).replace('.', ',');
  const body = rows.rows.map(mapOrder).map((o) => [
    o.number, new Date(o.createdAt).toISOString().slice(0, 16).replace('T', ' '), o.status,
    o.paymentMethod === 'store' ? 'en magasin' : o.paymentStatus, o.name, o.email, o.phone,
    o.shippingMethod === 'pickup' ? `Retrait ${o.storeName ?? ''}` : o.shippingMethod,
    o.address ? `${o.address.line1} ${o.address.line2 ?? ''} ${o.address.postalCode} ${o.address.city} ${o.address.country}`.replace(/\s+/g, ' ') : '',
    o.items.map((i: any) => `${i.quantity}x ${i.name}`).join(' | '),
    eur(o.subtotalCents), eur(o.discountCents), eur(o.shippingCents), eur(o.totalCents), o.couponCode ?? '',
  ]);
  res.setHeader('content-type', 'text/csv; charset=utf-8');
  res.setHeader('content-disposition', 'attachment; filename="commandes.csv"');
  res.send(toCsv([head, ...body]));
});

const statusSchema = z.object({ status: z.enum(['processing', 'shipped', 'ready', 'completed', 'cancelled']) });
orders.patch('/:id', async (req, res) => {
  const parsed = parseBody(statusSchema, req, res);
  if (!parsed) return;
  if (!z.uuid().safeParse(req.params.id).success) return res.status(400).json({ error: 'Requête invalide' });
  const next = parsed.status;
  const done = await tx(async (c) => {
    const { rows } = await c.query('select status, payment_method from orders where id = $1 for update', [req.params.id]);
    const cur = rows[0];
    if (!cur) return false;
    if (cur.status === 'cancelled') return null; // cancelled is final
    if (next === 'cancelled') {
      await c.query(`update coupons set used_count = greatest(used_count - 1, 0) where code = (select coupon_code from orders where id = $1)`, [req.params.id]);
      await c.query(
        `update products p set stock = p.stock + oi.quantity from order_items oi where oi.order_id = $1 and oi.product_id = p.id`,
        [req.params.id],
      );
    }
    // in-store payment is collected at pickup
    const paid = next === 'completed' && cur.payment_method === 'store';
    await c.query(
      `update orders set status = $2, payment_status = case when $3 then 'paid' else payment_status end,
         paid_at = case when $3 then now() else paid_at end where id = $1`,
      [req.params.id, next, paid],
    );
    return true;
  });
  if (done === false) return res.status(404).json({ error: 'Commande introuvable' });
  if (done === null) return res.status(409).json({ error: 'Commande déjà annulée' });
  res.json({ ok: true });
});
