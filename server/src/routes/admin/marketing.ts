import { Router } from 'express';
import { z } from 'zod';
import { query } from '../../db.js';
import { slugify } from '../../slug.js';
import { intParam, isUniqueViolation, parseBody } from './util.js';

export const coupons = Router();
export const promotions = Router();

const date = z.union([z.string().datetime({ offset: true }), z.literal(''), z.null()]).optional().transform((v) => (v ? v : null));

// ------------------------------------------------------------------ coupons
const couponBody = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,40}$/, '3 à 40 caractères : lettres, chiffres, - ou _'),
  kind: z.enum(['free_shipping', 'percent', 'fixed']),
  value: z.number().int().min(0).max(10_000_000).default(0),
  minSubtotalCents: z.number().int().min(0).default(0),
  startsAt: date, endsAt: date,
  maxUses: z.number().int().positive().nullable().default(null),
  active: z.boolean().default(true),
  description: z.string().trim().max(300).default(''),
}).refine((c) => c.kind !== 'percent' || (c.value >= 1 && c.value <= 100), { message: 'Pourcentage entre 1 et 100', path: ['value'] })
  .refine((c) => c.kind !== 'fixed' || c.value > 0, { message: 'Montant requis', path: ['value'] });

const mapCoupon = (r: any) => ({
  id: r.id, code: r.code, kind: r.kind, value: r.value, minSubtotalCents: r.min_subtotal_cents, startsAt: r.starts_at,
  endsAt: r.ends_at, maxUses: r.max_uses, usedCount: r.used_count, active: r.active, description: r.description,
});
const couponVals = (b: z.infer<typeof couponBody>) =>
  [b.code, b.kind, b.kind === 'free_shipping' ? 0 : b.value, b.minSubtotalCents, b.startsAt, b.endsAt, b.maxUses, b.active, b.description];

coupons.get('/', async (_req, res) => {
  const { rows } = await query('select * from coupons order by active desc, id desc');
  res.json(rows.map(mapCoupon));
});
coupons.post('/', async (req, res) => {
  const b = parseBody(couponBody, req, res);
  if (!b) return;
  try {
    const { rows } = await query(
      `insert into coupons (code, kind, value, min_subtotal_cents, starts_at, ends_at, max_uses, active, description) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
      couponVals(b),
    );
    res.status(201).json({ id: rows[0].id });
  } catch (e) {
    if (isUniqueViolation(e)) return res.status(409).json({ error: 'Ce code existe déjà' });
    throw e;
  }
});
coupons.put('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  const b = parseBody(couponBody, req, res);
  if (!id || !b) return;
  try {
    const { rowCount } = await query(
      `update coupons set code=$2, kind=$3, value=$4, min_subtotal_cents=$5, starts_at=$6, ends_at=$7, max_uses=$8, active=$9, description=$10 where id=$1`,
      [id, ...couponVals(b)],
    );
    if (!rowCount) return res.status(404).json({ error: 'Code introuvable' });
    res.json({ ok: true });
  } catch (e) {
    if (isUniqueViolation(e)) return res.status(409).json({ error: 'Ce code existe déjà' });
    throw e;
  }
});
coupons.delete('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  await query('delete from coupons where id = $1', [id]);
  res.json({ ok: true });
});

// -------------------------------------------------------------- promotions
const promoBody = z.object({
  title: z.string().trim().min(1, 'Titre requis').max(150),
  text: z.string().trim().max(300).default(''),
  detail: z.string().trim().max(1000).default(''),
  code: z.string().trim().toUpperCase().max(40).default(''),
  ctaLabel: z.string().trim().max(60).default(''),
  ctaUrl: z.string().trim().max(300).refine((u) => u === '' || u.startsWith('/') || u.startsWith('https://'), 'Lien interne (/boutique) ou https://').default(''),
  note: z.string().trim().max(300).default(''),
  startsAt: date, endsAt: date,
  active: z.boolean().default(true),
});
const mapPromo = (r: any) => ({
  id: r.id, slug: r.slug, title: r.title, text: r.text, detail: r.detail, code: r.code, ctaLabel: r.cta_label, ctaUrl: r.cta_url,
  note: r.note, startsAt: r.starts_at, endsAt: r.ends_at, position: r.position, active: r.active,
});

promotions.get('/', async (_req, res) => {
  const { rows } = await query('select * from promotions order by active desc, position, id');
  res.json(rows.map(mapPromo));
});
promotions.post('/', async (req, res) => {
  const b = parseBody(promoBody, req, res);
  if (!b) return;
  const pos = await query('select coalesce(max(position), 0) + 1 as n from promotions');
  let slug = slugify(b.title) || 'promo';
  const taken = await query('select 1 from promotions where slug = $1', [slug]);
  if (taken.rowCount) slug = `${slug}-${Date.now().toString(36)}`;
  const { rows } = await query(
    `insert into promotions (slug, title, text, detail, code, cta_label, cta_url, note, starts_at, ends_at, active, position)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [slug, b.title, b.text, b.detail, b.code, b.ctaLabel, b.ctaUrl, b.note, b.startsAt, b.endsAt, b.active, pos.rows[0].n],
  );
  res.status(201).json({ id: rows[0].id });
});
promotions.put('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  const b = parseBody(promoBody, req, res);
  if (!id || !b) return;
  const { rowCount } = await query(
    `update promotions set title=$2, text=$3, detail=$4, code=$5, cta_label=$6, cta_url=$7, note=$8, starts_at=$9, ends_at=$10, active=$11 where id=$1`,
    [id, b.title, b.text, b.detail, b.code, b.ctaLabel, b.ctaUrl, b.note, b.startsAt, b.endsAt, b.active],
  );
  if (!rowCount) return res.status(404).json({ error: 'Promotion introuvable' });
  res.json({ ok: true });
});
promotions.delete('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  await query('delete from promotions where id = $1', [id]);
  res.json({ ok: true });
});
