import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../../db.js';
import { slugify } from '../../slug.js';
import { intParam, isUniqueViolation, parseBody } from './util.js';

export const categories = Router();

const body = z.object({
  name: z.string().trim().min(1, 'Nom requis').max(150),
  slug: z.string().trim().max(100).optional(),
  description: z.string().trim().max(1000).default(''),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#8b5cf6'),
  imageUrl: z.string().max(500).refine((u) => /^(\/uploads\/|\/img\/|https:\/\/)/.test(u), 'URL d’image invalide').nullable().default(null),
});

const map = (r: any) => ({
  id: r.id, slug: r.slug, name: r.name, description: r.description, color: r.color, imageUrl: r.image_url,
  position: r.position, productCount: r.product_count ?? 0,
});

categories.get('/', async (_req, res) => {
  const { rows } = await query(
    `select c.*, count(p.id)::int as product_count from categories c left join products p on p.category_id = c.id
     group by c.id order by c.position, c.id`,
  );
  res.json(rows.map(map));
});

// must be declared before '/:id'
categories.put('/order', async (req, res) => {
  const b = parseBody(z.object({ ids: z.array(z.number().int().positive()).min(1).max(500) }), req, res);
  if (!b) return;
  await tx(async (c) => {
    for (const [i, id] of b.ids.entries()) await c.query('update categories set position = $2 where id = $1', [id, i + 1]);
  });
  res.json({ ok: true });
});

categories.post('/', async (req, res) => {
  const b = parseBody(body, req, res);
  if (!b) return;
  try {
    const pos = await query('select coalesce(max(position), 0) + 1 as n from categories');
    const { rows } = await query(
      `insert into categories (slug, name, description, color, image_url, position) values ($1,$2,$3,$4,$5,$6) returning id`,
      [slugify(b.slug || b.name) || 'categorie', b.name, b.description, b.color, b.imageUrl, pos.rows[0].n],
    );
    res.status(201).json({ id: rows[0].id });
  } catch (e) {
    if (isUniqueViolation(e)) return res.status(409).json({ error: 'Une catégorie avec cette adresse (slug) existe déjà' });
    throw e;
  }
});

categories.put('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  const b = parseBody(body, req, res);
  if (!id || !b) return;
  try {
    const cur = await query('select slug from categories where id = $1', [id]);
    if (!cur.rows[0]) return res.status(404).json({ error: 'Catégorie introuvable' });
    const slug = b.slug ? slugify(b.slug) || cur.rows[0].slug : cur.rows[0].slug;
    await query(`update categories set slug=$2, name=$3, description=$4, color=$5, image_url=$6 where id=$1`, [id, slug, b.name, b.description, b.color, b.imageUrl]);
    res.json({ ok: true });
  } catch (e) {
    if (isUniqueViolation(e)) return res.status(409).json({ error: 'Une catégorie avec cette adresse (slug) existe déjà' });
    throw e;
  }
});

categories.delete('/:id', async (req, res) => {
  const id = intParam(req.params.id);
  if (!id) return res.status(400).json({ error: 'Requête invalide' });
  const used = await query('select count(*)::int as n from products where category_id = $1', [id]);
  if (used.rows[0].n > 0) return res.status(409).json({ error: `Cette catégorie contient ${used.rows[0].n} produit(s) : déplacez-les d’abord.` });
  const { rowCount } = await query('delete from categories where id = $1', [id]);
  if (!rowCount) return res.status(404).json({ error: 'Catégorie introuvable' });
  res.json({ ok: true });
});
