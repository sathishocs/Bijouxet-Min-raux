import { Router } from 'express';
import { z } from 'zod';
import { hashPassword } from '../../auth.js';
import { query } from '../../db.js';
import { adminOf } from './session.js';
import { intParam, isUniqueViolation, parseBody, toCsv } from './util.js';

export const people = Router();

people.get('/customers', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().replace(/[%_\\]/g, '') : '';
  const { rows } = await query(
    `select u.id, u.email, u.first_name, u.last_name, u.phone, u.created_at,
       count(o.id) filter (where o.status not in ('pending','cancelled'))::int as orders,
       coalesce(sum(o.total_cents) filter (where o.payment_status = 'paid'), 0)::int as spent_cents,
       max(o.created_at) as last_order_at
     from users u left join orders o on o.user_id = u.id
     where ($1 = '' or u.email ilike '%' || $1 || '%' or unaccent(u.first_name || ' ' || u.last_name) ilike unaccent('%' || $1 || '%'))
     group by u.id order by u.created_at desc limit 500`,
    [q],
  );
  res.json(rows.map((r) => ({
    id: r.id, email: r.email, name: `${r.first_name} ${r.last_name}`.trim(), phone: r.phone, createdAt: r.created_at,
    orders: r.orders, spentCents: r.spent_cents, lastOrderAt: r.last_order_at,
  })));
});

people.get('/newsletter', async (_req, res) => {
  const { rows } = await query('select email, created_at from newsletter_subscribers order by created_at desc limit 5000');
  res.json(rows.map((r) => ({ email: r.email, createdAt: r.created_at })));
});
people.get('/newsletter/export.csv', async (_req, res) => {
  const { rows } = await query('select email, created_at from newsletter_subscribers order by created_at desc');
  res.setHeader('content-type', 'text/csv; charset=utf-8');
  res.setHeader('content-disposition', 'attachment; filename="newsletter.csv"');
  res.send(toCsv([['E-mail', 'Inscrit le'], ...rows.map((r) => [r.email, new Date(r.created_at).toISOString().slice(0, 10)])]));
});
people.delete('/newsletter/:email', async (req, res) => {
  await query('delete from newsletter_subscribers where email = $1', [String(req.params.email).toLowerCase()]);
  res.json({ ok: true });
});

people.get('/messages', async (_req, res) => {
  const { rows } = await query('select * from contact_messages order by created_at desc limit 500');
  res.json(rows.map((r) => ({ id: r.id, name: r.name, email: r.email, subject: r.subject, message: r.message, createdAt: r.created_at })));
});
people.delete('/messages/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  await query('delete from contact_messages where id = $1', [id]);
  res.json({ ok: true });
});

// ---------------------------------------------------------------- team
people.get('/team', async (_req, res) => {
  const { rows } = await query('select id, email, name, created_at, last_login_at from admins order by id');
  res.json(rows.map((r) => ({ id: r.id, email: r.email, name: r.name, createdAt: r.created_at, lastLoginAt: r.last_login_at })));
});
const newAdmin = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('E-mail invalide')).pipe(z.string().max(200)),
  name: z.string().trim().max(120).default(''),
  password: z.string().min(8, 'Au moins 8 caractères').max(200),
});
people.post('/team', async (req, res) => {
  const b = parseBody(newAdmin, req, res);
  if (!b) return;
  try {
    const { rows } = await query('insert into admins (email, name, password_hash) values ($1,$2,$3) returning id', [b.email, b.name, await hashPassword(b.password)]);
    res.status(201).json({ id: rows[0].id });
  } catch (e) {
    if (isUniqueViolation(e)) return res.status(409).json({ error: 'Un compte existe déjà avec cet e-mail' });
    throw e;
  }
});
people.delete('/team/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  if (id === adminOf(req).id) return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
  await query('delete from admins where id = $1', [id]);
  res.json({ ok: true });
});
