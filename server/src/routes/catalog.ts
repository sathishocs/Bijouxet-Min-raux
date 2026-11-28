import { Router } from 'express';
import { query } from '../db.js';
import { PRODUCT_SELECT, mapProduct } from '../mappers.js';
import { SHIPPING } from '../config.js';

export const catalog = Router();

catalog.get('/meta', async (_req, res) => {
  const [cats, stones, range] = await Promise.all([
    query(`select c.id, c.slug, c.name, c.description, c.color, c.image_url as "imageUrl",
                  count(p.id) filter (where p.active)::int as count
           from categories c left join products p on p.category_id = c.id
           group by c.id order by c.position`),
    query(`select stone, count(*)::int as count from products
           where active and stone <> '' group by stone order by count desc, stone`),
    query(`select coalesce(min(price_cents),0)::int as min, coalesce(max(price_cents),0)::int as max
           from products where active`),
  ]);
  res.json({
    categories: cats.rows,
    stones: stones.rows,
    priceRange: range.rows[0],
    shipping: Object.fromEntries(
      Object.entries(SHIPPING).map(([k, v]) => [k, { label: v.label, cents: v.cents, freeFromCents: v.freeFromCents }]),
    ),
  });
});

const SORTS: Record<string, string> = {
  new: 'p.created_at desc, p.id desc',
  featured: 'p.featured desc, p.created_at desc, p.id desc',
  price_asc: 'p.price_cents asc, p.id',
  price_desc: 'p.price_cents desc, p.id',
  name: 'p.name asc, p.id',
};

catalog.get('/products', async (req, res) => {
  const q = req.query;
  const where: string[] = ['p.active'];
  const params: unknown[] = [];
  // push a value and return its positional placeholder ($1, $2, ...)
  const param = (v: unknown) => { params.push(v); return `$${params.length}`; };

  if (typeof q.category === 'string' && q.category) where.push(`c.slug = ${param(q.category)}`);
  if (typeof q.stone === 'string' && q.stone) where.push(`p.stone = any(string_to_array(${param(q.stone)}, ','))`);
  if (typeof q.q === 'string' && q.q.trim()) {
    const p = param(`%${q.q.trim().replace(/[%_\\]/g, '')}%`);
    where.push(
      `(unaccent(p.name) ilike unaccent(${p}) or unaccent(p.stone) ilike unaccent(${p})` +
        ` or unaccent(p.short_description) ilike unaccent(${p}) or unaccent(array_to_string(p.properties, ' ')) ilike unaccent(${p})` +
        ` or p.ref ilike ${p})`,
    );
  }
  if (typeof q.ids === 'string' && q.ids) {
    const ids = q.ids.split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50);
    where.push(`p.id = any(${param(ids)})`);
  }
  if (q.min && !Number.isNaN(Number(q.min))) where.push(`p.price_cents >= ${param(Math.round(Number(q.min) * 100))}`);
  if (q.max && !Number.isNaN(Number(q.max))) where.push(`p.price_cents <= ${param(Math.round(Number(q.max) * 100))}`);
  if (q.inStock === '1') where.push('p.stock > 0');
  if (q.featured === '1') where.push('p.featured');
  if (q.hasImage === '1') where.push('p.image_url is not null');
  if (q.isNew === '1') where.push('p.is_new');
  if (q.exclude && !Number.isNaN(Number(q.exclude))) where.push(`p.id <> ${param(Number(q.exclude))}`);

  const sort = SORTS[String(q.sort)] ?? SORTS.featured;
  const limit = Math.min(Math.max(Number(q.limit) || 12, 1), 48);
  const page = Math.max(Number(q.page) || 1, 1);

  const whereSql = where.join(' and ');
  const total = await query(
    `select count(*)::int as n from products p join categories c on c.id = p.category_id where ${whereSql}`,
    params,
  );
  const rows = await query(
    `${PRODUCT_SELECT} where ${whereSql} order by ${sort} limit ${limit} offset ${(page - 1) * limit}`,
    params,
  );
  const n = total.rows[0].n as number;
  res.json({ items: rows.rows.map(mapProduct), total: n, page, pages: Math.max(Math.ceil(n / limit), 1) });
});

catalog.get('/products/:slug', async (req, res) => {
  const { rows } = await query(`${PRODUCT_SELECT} where p.slug = $1 and p.active`, [req.params.slug]);
  if (!rows[0]) return res.status(404).json({ error: 'Produit introuvable' });
  const product = mapProduct(rows[0]);
  const related = await query(
    `${PRODUCT_SELECT} where p.active and p.id <> $1 and (p.category_id = $2 or (p.stone <> '' and p.stone = $3))
     order by (p.category_id = $2) desc, p.featured desc, p.id limit 4`,
    [product.id, rows[0].category_id, product.stone],
  );
  res.json({ product, related: related.rows.map(mapProduct) });
});

catalog.get('/stores', async (_req, res) => {
  const { rows } = await query('select * from stores order by position');
  res.json(
    rows.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      address: s.address,
      postalCode: s.postal_code,
      city: s.city,
      phone: s.phone,
      description: s.description,
      mapsUrl: s.maps_url,
      imageUrl: s.image_url ?? null,
      hours: s.hours ?? [],
    })),
  );
});
