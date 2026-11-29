import { Router } from 'express';
import { query } from '../../db.js';

export const dashboard = Router();

dashboard.get('/', async (_req, res) => {
  const [k, series, recent, low, top, counts] = await Promise.all([
    query(`select
        coalesce(sum(total_cents) filter (where payment_status = 'paid' and paid_at >= date_trunc('day', now())), 0)::int as rev_today,
        coalesce(sum(total_cents) filter (where payment_status = 'paid' and paid_at >= now() - interval '7 days'), 0)::int as rev_7,
        coalesce(sum(total_cents) filter (where payment_status = 'paid' and paid_at >= now() - interval '30 days'), 0)::int as rev_30,
        count(*) filter (where status not in ('pending','cancelled') and created_at >= now() - interval '30 days')::int as orders_30,
        count(*) filter (where status not in ('pending','cancelled') and created_at >= date_trunc('day', now()))::int as orders_today,
        count(*) filter (where status in ('paid','processing'))::int as to_process,
        coalesce(avg(total_cents) filter (where status not in ('pending','cancelled') and created_at >= now() - interval '30 days'), 0)::int as avg_basket
      from orders`),
    query(`select to_char(d, 'YYYY-MM-DD') as date,
        coalesce(sum(o.total_cents) filter (where o.payment_status = 'paid'), 0)::int as revenue_cents,
        count(o.id) filter (where o.status not in ('pending','cancelled'))::int as orders
      from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d
      left join orders o on date_trunc('day', coalesce(o.paid_at, o.created_at)) = d
      group by d order by d`),
    query(`select o.number, o.id, o.status, o.total_cents, o.created_at, o.first_name, o.last_name
           from orders o where o.status <> 'pending' order by o.created_at desc limit 8`),
    query(`select id, name, ref, stock, image_url from products where active and stock <= 2 order by stock, name limit 8`),
    query(`select oi.name, oi.product_id, sum(oi.quantity)::int as qty, sum(oi.quantity * oi.unit_price_cents)::int as revenue_cents
           from order_items oi join orders o on o.id = oi.order_id
           where o.status not in ('pending','cancelled') and o.created_at >= now() - interval '30 days'
           group by oi.name, oi.product_id order by qty desc, revenue_cents desc limit 5`),
    query(`select
        (select count(*)::int from products where active) as products_active,
        (select count(*)::int from products where active and stock = 0) as out_of_stock,
        (select count(*)::int from users) as customers,
        (select count(*)::int from newsletter_subscribers) as subscribers,
        (select count(*)::int from contact_messages) as messages`),
  ]);
  const a = k.rows[0], c = counts.rows[0];
  res.json({
    revenueTodayCents: a.rev_today, revenue7Cents: a.rev_7, revenue30Cents: a.rev_30,
    orders30: a.orders_30, ordersToday: a.orders_today, toProcess: a.to_process, avgBasketCents: a.avg_basket,
    productsActive: c.products_active, outOfStock: c.out_of_stock, customers: c.customers, subscribers: c.subscribers, messages: c.messages,
    series: series.rows.map((r) => ({ date: r.date, revenueCents: r.revenue_cents, orders: r.orders })),
    recentOrders: recent.rows.map((o) => ({ id: o.id, number: o.number, status: o.status, totalCents: o.total_cents, createdAt: o.created_at, name: `${o.first_name} ${o.last_name}`.trim() })),
    lowStock: low.rows.map((p) => ({ id: p.id, name: p.name, ref: p.ref, stock: p.stock, imageUrl: p.image_url })),
    topProducts: top.rows.map((p) => ({ name: p.name, productId: p.product_id, quantity: p.qty, revenueCents: p.revenue_cents })),
  });
});
