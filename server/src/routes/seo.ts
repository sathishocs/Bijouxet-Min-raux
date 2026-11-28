import { Router } from 'express';
import { config } from '../config.js';
import { query } from '../db.js';

export const seo = Router();

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Same page set as the previous site's sitemap, minus its dummy template page (/a-propos-de-nous).
const STATIC = ['/', '/boutique', '/magasins', '/decouvrir', '/contact', '/livraison', '/paiement', '/cgv', '/confidentialite'];

seo.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    ['User-agent: *', 'Disallow: /admin', 'Disallow: /api/', 'Disallow: /compte', 'Disallow: /commande', 'Disallow: /panier', '', `Sitemap: ${config.siteUrl}/sitemap.xml`, ''].join('\n'),
  );
});

seo.get('/sitemap.xml', async (_req, res) => {
  const [cats, stores, products] = await Promise.all([
    query('select slug from categories order by position'),
    query('select slug from stores order by position'),
    query('select slug, created_at from products where active order by id'),
  ]);
  const url = (path: string, lastmod?: Date) =>
    `<url><loc>${esc(config.siteUrl + path)}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
  const body = [
    ...STATIC.map((p) => url(p)),
    ...stores.rows.map((s) => url(`/magasins/${s.slug}`)),
    ...cats.rows.map((c) => url(`/boutique?categorie=${c.slug}`)),
    ...products.rows.map((p) => url(`/produit/${p.slug}`, p.created_at)),
  ].join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`);
});
