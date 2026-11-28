import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { Request } from 'express';
import { z } from 'zod';
import { createSession, destroySession, getUser, hashPassword, requireUser, verifyPassword } from '../auth.js';
import type { SessionUser } from '../auth.js';
import { query } from '../db.js';
import { evaluateCoupon } from '../coupons.js';
import type { CouponRow } from '../coupons.js';
import { shippingCost } from '../config.js';

export const account = Router();

// brute-force protection only on credential endpoints (/auth/me runs on every page load)
const credentials = rateLimit({
  windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' },
});

const registerSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(8, 'Mot de passe : 8 caractères minimum').max(200),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(30).optional().default(''),
});

account.post('/auth/register', credentials, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Veuillez vérifier le formulaire' });
  }
  const d = parsed.data;
  const email = d.email.toLowerCase();
  const hash = await hashPassword(d.password);
  const { rows } = await query(
    `insert into users (email, password_hash, first_name, last_name, phone) values ($1,$2,$3,$4,$5)
     on conflict (email) do nothing returning id`,
    [email, hash, d.firstName, d.lastName, d.phone],
  );
  if (!rows[0]) return res.status(409).json({ error: 'Un compte existe déjà avec cette adresse e-mail' });
  await createSession(res, rows[0].id);
  res.status(201).json({ user: { id: rows[0].id, email, firstName: d.firstName, lastName: d.lastName, phone: d.phone } });
});

const loginSchema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });
// Same cost whether or not the e-mail exists → no account enumeration by timing.
const DUMMY = 'scrypt$AAAAAAAAAAAAAAAAAAAAAA==$' + 'A'.repeat(86) + '==';

account.post('/auth/login', credentials, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'E-mail ou mot de passe invalide' });
  const { rows } = await query('select * from users where email = $1', [parsed.data.email.toLowerCase()]);
  const u = rows[0];
  const ok = await verifyPassword(parsed.data.password, u?.password_hash ?? DUMMY);
  if (!u || !ok) return res.status(401).json({ error: 'E-mail ou mot de passe incorrect' });
  await createSession(res, u.id);
  res.json({ user: { id: u.id, email: u.email, firstName: u.first_name, lastName: u.last_name, phone: u.phone } });
});

account.post('/auth/logout', async (req, res) => {
  await destroySession(req, res);
  res.json({ ok: true });
});

account.get('/auth/me', async (req, res) => {
  res.json({ user: await getUser(req) });
});

account.get('/account/orders', requireUser, async (req, res) => {
  const user = (req as Request & { user: SessionUser }).user;
  const { rows } = await query(
    `select o.id, o.number, o.status, o.payment_method, o.payment_status, o.shipping_method, o.total_cents, o.created_at,
       (select coalesce(sum(quantity), 0)::int from order_items i where i.order_id = o.id) as items
     from orders o where o.user_id = $1 and o.status <> 'pending' order by o.created_at desc limit 100`,
    [user.id],
  );
  res.json(
    rows.map((o) => ({
      id: o.id, number: o.number, status: o.status, paymentMethod: o.payment_method, paymentStatus: o.payment_status,
      shippingMethod: o.shipping_method, totalCents: o.total_cents, createdAt: o.created_at, items: o.items,
    })),
  );
});

// ---------- public: active promotions (banners) & coupon preview ----------

account.get('/promotions', async (_req, res) => {
  const { rows } = await query(
    `select * from promotions where active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())
     order by position, id`,
  );
  res.json(
    rows.map((p) => ({
      id: p.id, slug: p.slug, title: p.title, text: p.text, detail: p.detail, code: p.code,
      ctaLabel: p.cta_label, ctaUrl: p.cta_url, note: p.note, endsAt: p.ends_at,
    })),
  );
});

const validateSchema = z.object({
  code: z.string().trim().min(1).max(40),
  subtotalCents: z.number().int().min(0),
  shippingMethod: z.enum(['colissimo', 'europe', 'pickup']),
});

account.post('/coupons/validate', async (req, res) => {
  const parsed = validateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: 'Code promo invalide' });
  const { code, subtotalCents, shippingMethod } = parsed.data;
  const { rows } = await query<CouponRow>('select * from coupons where upper(code) = upper($1)', [code]);
  const r = evaluateCoupon(rows[0], subtotalCents, shippingMethod);
  if (!r.ok) return res.status(200).json({ ok: false, error: r.error });
  res.json({
    ok: true,
    code: r.coupon.code,
    kind: r.coupon.kind,
    description: r.coupon.description,
    discountCents: r.discountCents,
    freeShipping: r.freeShipping,
    shippingSavedCents: r.freeShipping ? shippingCost(shippingMethod, subtotalCents) : 0,
  });
});
