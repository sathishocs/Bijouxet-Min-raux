import type { Request, Response, NextFunction } from 'express';

/**
 * 301 redirects from the OLD site (IONOS builder) to the new URLs, so existing Google
 * rankings and bookmarks keep working after the switch-over.
 */
const PAGES: Record<string, string> = {
  '/accedez-a-notre-boutique': '/boutique',
  '/nos-magasins': '/magasins',
  '/magasin-lyon': '/magasins/lyon',
  '/magasin-brignais': '/magasins/brignais',
  '/magasin-vienne': '/magasins/vienne',
  '/nous-decouvrir': '/decouvrir',
  '/a-propos-de-nous': '/decouvrir', // dummy IONOS template page ("Puur" clinic) that was left in the old sitemap
  '/nous-contacter': '/contact',
  '/conditions-de-livraisons': '/livraison',
  '/conditions-de-paiements': '/paiement',
  '/politique-de-confidentialite': '/confidentialite',
};

// old category id (…-c<id>) → new category slug
const CATEGORIES: Record<string, string> = {
  '173140872': 'bracelets',
  '173139090': 'bagues-reglables',
  '173140873': 'pendentifs',
  '173141022': 'galets-petits-prix',
  '173144096': 'galets-pieces-uniques',
  '190960256': 'coeurs',
  '174202186': 'bien-etre-protection',
  '187839252': 'pieces-exceptionnelles',
};

// old product id (…-p<id>) → new product slug (only the products we could read on the old site)
const PRODUCTS: Record<string, string> = {
  '799974753': 'turquoise-bague-ajustable-acier-inoxydable',
  '703200997': 'labradorite-polie-pierre-naturelle-mc2404002',
  '811004925': 'amethyste-pendentif-beliere',
  '703226076': 'lapis-lazuli-galet-pierre-naturelle-extra',
  '703226031': 'labradorite-polie-pierre-naturelle-mc2404003',
  '706601597': 'spinelle-noire-bracelet-pierre-mineraux',
  '802186003': 'charoite-bague-ajustable-acier-inoxydable',
  '820117272': 'tourmaline-noire-pendentif-beliere',
};

export function legacyRedirects(req: Request, res: Response, next: NextFunction) {
  const path = req.path.replace(/\/+$/, '') || '/';
  const direct = PAGES[path];
  if (direct) return res.redirect(301, direct);

  if (path.startsWith('/accedez-a-notre-boutique/')) {
    const last = path.split('/').pop() ?? '';
    const cat = /-c(\d+)$/.exec(last)?.[1];
    if (cat && CATEGORIES[cat]) return res.redirect(301, `/boutique?categorie=${CATEGORIES[cat]}`);
    const prod = /-p(\d+)$/.exec(last)?.[1];
    if (prod && PRODUCTS[prod]) return res.redirect(301, `/produit/${PRODUCTS[prod]}`);
    if (last === 'cart') return res.redirect(301, '/panier');
    return res.redirect(301, '/boutique');
  }
  next();
}
