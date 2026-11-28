import { timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { query, tx } from '../db.js';
import { PRODUCT_SELECT, mapProduct } from '../mappers.js';

export const admin = Router();

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const given = Buffer.from(String(req.headers['x-admin-token'] ?? ''));
  const expected = Buffer.from(config.adminToken);
  const ok =
    expected.length >= 12 && given.length === expected.length && timingSafeEqual(given, expected);
  if (!ok) return res.status(401).json({ error: 'Accès refusé' });
  next();
}
admin.use(requireAdmin);

admin.get('/stats', async (_req, res) => {
  const { rows } = await query(`
    select
      count(*) filter (where status not in ('pending','cancelled'))::int as orders,
      coalesce(sum(total_cents) filter (where payment_status = 'paid'), 0)::int as revenue_cents,
      count(*) filter (where status in ('paid','processing'))::int as to_process
    from orders`);
  const low = await query('select count(*)::int as n from products where active and stock <= 2');
  const subs = await query('select count(*)::int as n from newsletter_subscribers');
  const msgs = await query('select count(*)::int as n from contact_messages');
  res.json({
    orders: rows[0].orders,
    revenueCents: rows[0].revenue_cents,
    toProcess: rows[0].to_process,
    lowStock: low.rows[0].n,
    subscribers: subs.rows[0].n,
    messages: msgs.rows[0].n,
  });
});

admin.get('/orders', async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const { rows } = await query(
    `select o.*, s.name as store_name,
       (select json_agg(json_build_object('name', i.name, 'quantity', i.quantity, 'unitPriceCents', i.unit_price_cents, 'ref', i.ref) order by i.id)
        from order_items i where i.order_id = o.id) as items
     from orders o left join stores s on s.id = o.pickup_store_id
     where ($1 = '' or o.status = $1) and o.status <> 'pending'
     order by o.created_at desc limit 200`,
    [status],
  );
  res.json(
    rows.map((o) => ({
      id: o.id, number: o.number, status: o.status, paymentMethod: o.payment_method, paymentStatus: o.payment_status,
      email: o.email, name: `${o.first_name} ${o.last_name}`, phone: o.phone, shippingMethod: o.shipping_method,
      storeName: o.store_name, address: o.address, note: o.note, subtotalCents: o.subtotal_cents,
      shippingCents: o.shipping_cents, totalCents: o.total_cents, createdAt: o.created_at, items: o.items ?? [],
    })),
  );
});

const statusSchema = z.object({
  status: z.enum(['processing', 'shipped', 'ready', 'completed', 'cancelled']),
});
admin.patch('/orders/:id', async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!z.uuid().safeParse(req.params.id).success || !parsed.success) return res.status(400).json({ error: 'Requête invalide' });
  const next = parsed.data.status;
  const done = await tx(async (c) => {
    const { rows } = await c.query('select status, payment_method from orders where id = $1 for update', [req.params.id]);
    const cur = rows[0];
    if (!cur) return false;
    if (cur.status === 'cancelled') return null; // cancelled is final
    if (next === 'cancelled') {
      await c.query(`update coupons set used_count = greatest(used_count - 1, 0) where code = (select coupon_code from orders where id = $1)`, [req.params.id]);
      await c.query(
        `update products p set stock = p.stock + oi.quantity
         from order_items oi where oi.order_id = $1 and oi.product_id = p.id`,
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

admin.get('/products', async (_req, res) => {
  const { rows } = await query(`${PRODUCT_SELECT} order by p.category_id, p.name`);
  res.json(rows.map((r) => ({ ...mapProduct(r), active: r.active })));
});

const productPatch = z.object({
  priceCents: z.number().int().min(0).max(10_000_000).optional(),
  stock: z.number().int().min(0).max(100_000).optional(),
  active: z.boolean().optional(),
});
admin.patch('/products/:id', async (req, res) => {
  const parsed = productPatch.safeParse(req.body);
  const id = Number(req.params.id);
  if (!parsed.success || !Number.isInteger(id)) return res.status(400).json({ error: 'Requête invalide' });
  const p = parsed.data;
  const { rowCount } = await query(
    `update products set price_cents = coalesce($2, price_cents), stock = coalesce($3, stock), active = coalesce($4, active)
     where id = $1`,
    [id, p.priceCents ?? null, p.stock ?? null, p.active ?? null],
  );
  if (!rowCount) return res.status(404).json({ error: 'Produit introuvable' });
  res.json({ ok: true });
});
