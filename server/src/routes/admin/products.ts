import { Router } from 'express';
import { z } from 'zod';
import { query } from '../../db.js';
import { slugify } from '../../slug.js';
import { intParam, isFkViolation, isUniqueViolation, parseBody } from './util.js';

export const products = Router();

const imageUrl = z.string().max(500).refine((u) => /^(\/uploads\/|\/img\/|https:\/\/)/.test(u), 'URL d’image invalide');

const productBody = z.object({
  name: z.string().trim().min(1, 'Nom requis').max(200),
  ref: z.string().trim().max(60).default(''),
  slug: z.string().trim().max(100).optional(),
  categoryId: z.number().int().positive('Catégorie requise'),
  stone: z.string().trim().max(80).default(''),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#a78bfa'),
  origin: z.string().trim().max(120).default(''),
  properties: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  shortDescription: z.string().trim().max(300).default(''),
  description: z.string().trim().max(8000).default(''),
  priceCents: z.number().int().min(0).max(10_000_000),
  compareAtCents: z.number().int().positive().max(10_000_000).nullable().default(null),
  stock: z.number().int().min(0).max(100_000),
  weightG: z.number().int().min(0).max(100_000).default(50),
  images: z.array(imageUrl).max(12).default([]),
  featured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  active: z.boolean().default(true),
});

const ROW = `p.*, c.name as category_name, c.slug as category_slug`;
const FROM = `from products p join categories c on c.id = p.category_id`;
const mapRow = (r: any) => ({
  id: r.id, ref: r.ref, slug: r.slug, name: r.name, categoryId: r.category_id,
  category: { slug: r.category_slug, name: r.category_name },
  stone: r.stone, color: r.color, origin: r.origin, properties: r.properties,
  shortDescription: r.short_description, description: r.description,
  priceCents: r.price_cents, compareAtCents: r.compare_at_cents, stock: r.stock, weightG: r.weight_g,
  imageUrl: r.image_url, images: r.images, featured: r.featured, isNew: r.is_new, active: r.active, createdAt: r.created_at,
});

products.get('/', async (req, res) => {
  const q = req.query;
  const where: string[] = [];
  const params: unknown[] = [];
  const param = (v: unknown) => { params.push(v); return `$${params.length}`; };

  if (typeof q.q === 'string' && q.q.trim()) {
    const p = param(`%${q.q.trim().replace(/[%_\\]/g, '')}%`);
    where.push(`(unaccent(p.name) ilike unaccent(${p}) or p.ref ilike ${p} or unaccent(p.stone) ilike unaccent(${p}))`);
  }
  const cat = intParam(q.category);
  if (cat) where.push(`p.category_id = ${param(cat)}`);
  if (q.status === 'active') where.push('p.active');
  if (q.status === 'inactive') where.push('not p.active');
  if (q.status === 'out') where.push('p.stock = 0');
  if (q.status === 'low') where.push('p.stock between 1 and 2');

  const SORTS: Record<string, string> = {
    new: 'p.created_at desc, p.id desc', name: 'p.name asc', price_asc: 'p.price_cents asc', price_desc: 'p.price_cents desc',
    stock_asc: 'p.stock asc, p.name', stock_desc: 'p.stock desc, p.name',
  };
  const sort = SORTS[String(q.sort)] ?? SORTS.new;
  const limit = Math.min(Math.max(Number(q.limit) || 25, 1), 100);
  const page = Math.max(Number(q.page) || 1, 1);
  const w = where.length ? `where ${where.join(' and ')}` : '';

  const total = await query(`select count(*)::int as n ${FROM} ${w}`, params);
  const rows = await query(`select ${ROW} ${FROM} ${w} order by ${sort} limit ${limit} offset ${(page - 1) * limit}`, params);
  const n = total.rows[0].n as number;
  res.json({ items: rows.rows.map(mapRow), total: n, page, pages: Math.max(Math.ceil(n / limit), 1) });
});

products.get('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  const { rows } = await query(`select ${ROW} ${FROM} where p.id = $1`, [id]);
  if (!rows[0]) return res.status(404).json({ error: 'Produit introuvable' });
  res.json(mapRow(rows[0]));
});

async function uniqueSlug(base: string, exceptId: number | null): Promise<string> {
  const root = slugify(base) || 'produit';
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const { rowCount } = await query('select 1 from products where slug = $1 and ($2::int is null or id <> $2)', [candidate, exceptId]);
    if (!rowCount) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

const values = (b: z.infer<typeof productBody>, slug: string) => [
  b.ref, slug, b.name, b.shortDescription, b.description, b.categoryId, b.stone, b.color, b.origin, b.properties,
  b.priceCents, b.compareAtCents, b.stock, b.weightG, b.images[0] ?? null, b.images, b.featured, b.isNew, b.active,
];

products.post('/', async (req, res) => {
  const b = parseBody(productBody, req, res);
  if (!b) return;
  try {
    const slug = await uniqueSlug(b.slug || `${b.name} ${b.ref}`, null);
    const { rows } = await query(
      `insert into products (ref, slug, name, short_description, description, category_id, stone, color, origin, properties,
         price_cents, compare_at_cents, stock, weight_g, image_url, images, featured, is_new, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) returning id`,
      values(b, slug),
    );
    res.status(201).json({ id: rows[0].id });
  } catch (e) {
    if (isFkViolation(e)) return res.status(400).json({ error: 'Catégorie introuvable' });
    throw e;
  }
});

products.put('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  const b = parseBody(productBody, req, res);
  if (!id || !b) return;
  try {
    const cur = await query('select slug from products where id = $1', [id]);
    if (!cur.rows[0]) return res.status(404).json({ error: 'Produit introuvable' });
    // keep the public URL stable unless the slug was explicitly edited
    const slug = b.slug && b.slug !== cur.rows[0].slug ? await uniqueSlug(b.slug, id) : cur.rows[0].slug;
    await query(
      `update products set ref=$1, slug=$2, name=$3, short_description=$4, description=$5, category_id=$6, stone=$7, color=$8,
         origin=$9, properties=$10, price_cents=$11, compare_at_cents=$12, stock=$13, weight_g=$14, image_url=$15, images=$16,
         featured=$17, is_new=$18, active=$19 where id = $20`,
      [...values(b, slug), id],
    );
    res.json({ ok: true, slug });
  } catch (e) {
    if (isFkViolation(e)) return res.status(400).json({ error: 'Catégorie introuvable' });
    throw e;
  }
});

// quick inline edits from the list
const quick = z.object({
  priceCents: z.number().int().min(0).max(10_000_000).optional(),
  stock: z.number().int().min(0).max(100_000).optional(),
  active: z.boolean().optional(),
});
products.patch('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  const p = parseBody(quick, req, res);
  if (!id || !p) return;
  const { rowCount } = await query(
    `update products set price_cents = coalesce($2, price_cents), stock = coalesce($3, stock), active = coalesce($4, active) where id = $1`,
    [id, p.priceCents ?? null, p.stock ?? null, p.active ?? null],
  );
  if (!rowCount) return res.status(404).json({ error: 'Produit introuvable' });
  res.json({ ok: true });
});

const bulk = z.object({
  ids: z.array(z.number().int().positive()).min(1).max(200),
  action: z.enum(['activate', 'deactivate', 'delete']),
});
products.post('/bulk', async (req, res) => {
  const b = parseBody(bulk, req, res);
  if (!b) return;
  if (b.action === 'delete') {
    // products that were ordered are kept (history) and just hidden
    const hidden = await query(
      `update products set active = false where id = any($1) and exists (select 1 from order_items oi where oi.product_id = products.id) returning id`,
      [b.ids],
    );
    const del = await query(
      `delete from products where id = any($1) and not exists (select 1 from order_items oi where oi.product_id = products.id)`,
      [b.ids],
    );
    return res.json({ deleted: del.rowCount, hidden: hidden.rowCount });
  }
  const r = await query('update products set active = $2 where id = any($1)', [b.ids, b.action === 'activate']);
  res.json({ updated: r.rowCount });
});

products.delete('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  try {
    const { rowCount } = await query('delete from products where id = $1', [id]);
    if (!rowCount) return res.status(404).json({ error: 'Produit introuvable' });
    res.json({ ok: true });
  } catch (e) {
    if (isFkViolation(e)) return res.status(409).json({ error: 'Ce produit figure dans des commandes : masquez-le plutôt que de le supprimer.' });
    throw e;
  }
});
