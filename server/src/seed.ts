import { pool } from './db.js';

const CDN = '/img/products';

const IMG = (name: string) => `${CDN}/${name}.jpg`;
const categories = [
  { slug: 'bracelets', name: 'Bracelets pierres minéraux', color: '#8b5cf6', image: IMG('spinelle-bracelet'), description: 'Bracelets élastiques en perles de pierres naturelles, montés en boutique. Réglage de taille offert.' },
  { slug: 'bagues-reglables', name: 'Bagues réglables pierres minéraux', color: '#a78bfa', image: IMG('charoite-bague'), description: 'Bagues ajustables en acier inoxydable serties de pierres naturelles.' },
  { slug: 'pendentifs', name: 'Pendentifs pierre naturelle minéraux', color: '#c084fc', image: IMG('tourmaline-pendentif'), description: 'Pendentifs en pierres naturelles avec bélière, à porter au quotidien.' },
  { slug: 'galets-petits-prix', name: 'Galets petits prix minéraux', color: '#7c3aed', image: IMG('amethyste-pendentif'), description: 'Pierres roulées à petit prix : idéales pour débuter ou offrir.' },
  { slug: 'galets-pieces-uniques', name: 'Galets pierre minéraux - Pièces uniques', color: '#6d28d9', image: IMG('lapis-galet'), description: 'Galets et pierres polies sélectionnés un par un. Chaque pièce est unique.' },
  { slug: 'coeurs', name: 'Cœurs pierres minéraux', color: '#d946ef', image: IMG('labradorite-2404003'), description: 'Cœurs taillés dans des pierres naturelles : un cadeau qui a du sens.' },
  { slug: 'bien-etre-protection', name: 'Bien-être et Protection', color: '#8b5cf6', image: IMG('turquoise-bague'), description: 'Pendules, encens, bols chantants et kits de lithothérapie.' },
  { slug: 'pieces-exceptionnelles', name: 'Pièces Exceptionnelles: Minéraux et Bijoux', color: '#5b21b6', image: IMG('labradorite-2404002'), description: 'Minéraux de collection et bijoux en argent 925 réalisés en boutique.' },
];

const stores = [
  {
    slug: 'lyon', name: 'Minéral Création Lyon', address: '57 passage de l’Argue', postal_code: '69002', city: 'Lyon', phone: '04 78 79 99 73', position: 1,
    description: 'Minéral Création Lyon a ouvert en septembre 2022, afin de permettre à nos clients lyonnais de profiter de nos produits, de nos conseils en lithothérapie et énergétique.',
    hours: [
      { label: 'Mardi au vendredi', time: '10h30 - 13h / 14h30 - 19h', days: [2, 3, 4, 5], ranges: [['10:30', '13:00'], ['14:30', '19:00']] },
      { label: 'Samedi', time: '10h - 13h / 14h30 - 19h', days: [6], ranges: [['10:00', '13:00'], ['14:30', '19:00']] },
    ],
  },
  {
    slug: 'brignais', name: 'Minéral Création Brignais', address: '50 rue Général de Gaulle', postal_code: '69530', city: 'Brignais', phone: '04 78 05 14 47', position: 2,
    description: 'Le magasin de Brignais est le premier d’une longue histoire d’amour avec les pierres et minéraux. Créé en 2006, il est le plus grand magasin de la région lyonnaise : minéraux bruts, polis, de collection, bijoux argent et pierres naturelles, art népalais, encens, pendules et décoration bien-être.',
    hours: [
      { label: 'Mardi au vendredi', time: '10h - 13h / 14h - 19h', days: [2, 3, 4, 5], ranges: [['10:00', '13:00'], ['14:00', '19:00']] },
      { label: 'Samedi', time: '10h - 19h', days: [6], ranges: [['10:00', '19:00']] },
    ],
  },
  {
    slug: 'vienne', name: 'Minéral Création Vienne', address: '9 rue de la Chaîne', postal_code: '38200', city: 'Vienne', phone: '04 69 32 44 31', position: 3,
    description: 'Le magasin de Vienne est situé au cœur de la ville, à proximité immédiate de la Mairie de Vienne. Il propose nos sélections de minéraux et bijoux à notre fidèle clientèle viennoise.',
    hours: [
      { label: 'Mardi au samedi', time: '10h - 12h30 / 14h30 - 19h', days: [2, 3, 4, 5, 6], ranges: [['10:00', '12:30'], ['14:30', '19:00']] },
    ],
  },
];

const STONES: Record<string, { color: string; props: string[]; origin: string }> = {
  'Améthyste': { color: '#9b6fd1', props: ['Apaisement', 'Sommeil', 'Intuition'], origin: 'Brésil' },
  'Quartz rose': { color: '#f0aac0', props: ['Douceur', 'Amour de soi', 'Harmonie'], origin: 'Madagascar' },
  'Œil de tigre': { color: '#b9843a', props: ['Confiance', 'Ancrage', 'Courage'], origin: 'Afrique du Sud' },
  'Labradorite': { color: '#5d7f9e', props: ['Protection', 'Intuition', 'Transformation'], origin: 'Madagascar' },
  'Lapis-lazuli': { color: '#2f4b9c', props: ['Communication', 'Sagesse', 'Clarté'], origin: 'Afghanistan' },
  'Turquoise': { color: '#3bb3a8', props: ['Protection', 'Communication', 'Équilibre'], origin: 'Chine' },
  'Charoite': { color: '#6a3d8f', props: ['Transformation', 'Calme', 'Lâcher-prise'], origin: 'Russie' },
  'Tourmaline noire': { color: '#2d2b36', props: ['Protection', 'Ancrage', 'Purification'], origin: 'Brésil' },
  'Spinelle noire': { color: '#27262e', props: ['Ancrage', 'Protection', 'Énergie'], origin: 'Madagascar' },
  'Citrine': { color: '#e8b53f', props: ['Joie', 'Énergie', 'Abondance'], origin: 'Brésil' },
  'Obsidienne': { color: '#26242c', props: ['Protection', 'Ancrage', 'Vérité'], origin: 'Mexique' },
  'Aventurine': { color: '#4f9d6b', props: ['Chance', 'Optimisme', 'Sérénité'], origin: 'Inde' },
  'Jaspe rouge': { color: '#b5443a', props: ['Vitalité', 'Ancrage', 'Endurance'], origin: 'Inde' },
  'Cristal de roche': { color: '#cfe0ee', props: ['Clarté', 'Amplification', 'Purification'], origin: 'Brésil' },
  'Mixte': { color: '#a78bfa', props: ['Harmonie', 'Équilibre', 'Bien-être'], origin: 'Divers' },
  '': { color: '#c9bfae', props: [], origin: '' },
};

type P = {
  name: string; cat: string; stone: string; price: number; stock: number; ref: string;
  img?: string; short?: string; featured?: boolean; isNew?: boolean; compareAt?: number;
  origin?: string; weight?: number; slug?: string; color?: string;
};

const products: P[] = [
  // Bracelets
  { name: 'Spinelle noire bracelet pierre minéraux', cat: 'bracelets', stone: 'Spinelle noire', price: 19.9, stock: 8, ref: 'MC-B101', img: `${CDN}/spinelle-bracelet.jpg`, featured: true, slug: 'spinelle-noire-bracelet-pierre-mineraux' },
  { name: 'Améthyste bracelet perles 8 mm', cat: 'bracelets', stone: 'Améthyste', price: 22.9, stock: 12, ref: 'MC-B102', featured: true, isNew: true },
  { name: 'Quartz rose bracelet perles 8 mm', cat: 'bracelets', stone: 'Quartz rose', price: 21.9, stock: 14, ref: 'MC-B103', featured: true },
  { name: 'Œil de tigre bracelet perles 8 mm', cat: 'bracelets', stone: 'Œil de tigre', price: 19.9, stock: 10, ref: 'MC-B104' },
  { name: 'Labradorite bracelet perles 8 mm', cat: 'bracelets', stone: 'Labradorite', price: 29.9, stock: 6, ref: 'MC-B105', isNew: true },
  { name: 'Lapis-lazuli bracelet perles 8 mm', cat: 'bracelets', stone: 'Lapis-lazuli', price: 27.9, stock: 7, ref: 'MC-B106' },
  // Bagues
  { name: 'Turquoise bague ajustable acier inoxydable', cat: 'bagues-reglables', stone: 'Turquoise', price: 24, stock: 9, ref: 'MC-R6', img: `${CDN}/turquoise-bague.jpg`, featured: true, isNew: true, slug: 'turquoise-bague-ajustable-acier-inoxydable', weight: 8 },
  { name: 'Charoite bague ajustable acier inoxydable', cat: 'bagues-reglables', stone: 'Charoite', price: 26, stock: 5, ref: 'MC-R7', img: `${CDN}/charoite-bague.jpg`, featured: true, isNew: true, slug: 'charoite-bague-ajustable-acier-inoxydable', weight: 8 },
  { name: 'Améthyste bague ajustable acier inoxydable', cat: 'bagues-reglables', stone: 'Améthyste', price: 24, stock: 11, ref: 'MC-R8', weight: 8 },
  { name: 'Labradorite bague ajustable acier inoxydable', cat: 'bagues-reglables', stone: 'Labradorite', price: 26, stock: 6, ref: 'MC-R9', weight: 8 },
  { name: 'Quartz rose bague ajustable acier inoxydable', cat: 'bagues-reglables', stone: 'Quartz rose', price: 22, stock: 8, ref: 'MC-R10', weight: 8 },
  // Pendentifs
  { name: 'Améthyste pendentif bélière', cat: 'pendentifs', stone: 'Améthyste', price: 6.5, stock: 25, ref: 'MC-P8', img: `${CDN}/amethyste-pendentif.jpg`, featured: true, isNew: true, slug: 'amethyste-pendentif-beliere', weight: 12 },
  { name: 'Tourmaline noire pendentif bélière', cat: 'pendentifs', stone: 'Tourmaline noire', price: 8.9, stock: 18, ref: 'MC-P9', img: `${CDN}/tourmaline-pendentif.jpg`, featured: true, isNew: true, slug: 'tourmaline-noire-pendentif-beliere', weight: 12 },
  { name: 'Citrine pendentif bélière', cat: 'pendentifs', stone: 'Citrine', price: 7.9, stock: 15, ref: 'MC-P10', isNew: true, weight: 12 },
  { name: 'Lapis-lazuli pendentif bélière', cat: 'pendentifs', stone: 'Lapis-lazuli', price: 9.9, stock: 12, ref: 'MC-P11', weight: 12 },
  { name: 'Œil de tigre pendentif bélière', cat: 'pendentifs', stone: 'Œil de tigre', price: 6.9, stock: 20, ref: 'MC-P12', weight: 12 },
  // Galets petits prix
  { name: 'Améthyste galet pierre roulée', cat: 'galets-petits-prix', stone: 'Améthyste', price: 4.5, stock: 40, ref: 'MC-G1', weight: 25 },
  { name: 'Quartz rose galet pierre roulée', cat: 'galets-petits-prix', stone: 'Quartz rose', price: 3.9, stock: 45, ref: 'MC-G2', weight: 25 },
  { name: 'Obsidienne galet pierre roulée', cat: 'galets-petits-prix', stone: 'Obsidienne', price: 3.5, stock: 50, ref: 'MC-G3', weight: 25 },
  { name: 'Aventurine galet pierre roulée', cat: 'galets-petits-prix', stone: 'Aventurine', price: 3.5, stock: 50, ref: 'MC-G4', weight: 25 },
  // Galets pièces uniques
  { name: 'Labradorite polie pierre naturelle', cat: 'galets-pieces-uniques', stone: 'Labradorite', price: 42.3, stock: 1, ref: 'MC2404002', img: `${CDN}/labradorite-2404002.jpg`, featured: true, slug: 'labradorite-polie-pierre-naturelle-mc2404002', weight: 140 },
  { name: 'Labradorite polie pierre naturelle', cat: 'galets-pieces-uniques', stone: 'Labradorite', price: 36, stock: 1, ref: 'MC2404003', img: `${CDN}/labradorite-2404003.jpg`, featured: true, slug: 'labradorite-polie-pierre-naturelle-mc2404003', weight: 120 },
  { name: 'Lapis Lazuli galet pierre naturelle EXTRA', cat: 'galets-pieces-uniques', stone: 'Lapis-lazuli', price: 18.9, stock: 1, ref: 'MC2404010', img: `${CDN}/lapis-galet.jpg`, featured: true, slug: 'lapis-lazuli-galet-pierre-naturelle-extra', weight: 60 },
  { name: 'Jaspe rouge galet pièce unique', cat: 'galets-pieces-uniques', stone: 'Jaspe rouge', price: 14.9, stock: 1, ref: 'MC2404011', weight: 90 },
  // Cœurs
  { name: 'Quartz rose cœur pierre naturelle', cat: 'coeurs', stone: 'Quartz rose', price: 12.9, stock: 10, ref: 'MC-C1', featured: true, weight: 45 },
  { name: 'Améthyste cœur pierre naturelle', cat: 'coeurs', stone: 'Améthyste', price: 14.9, stock: 8, ref: 'MC-C2', weight: 45 },
  { name: 'Obsidienne cœur pierre naturelle', cat: 'coeurs', stone: 'Obsidienne', price: 13.9, stock: 8, ref: 'MC-C3', weight: 45 },
  { name: 'Labradorite cœur pierre naturelle', cat: 'coeurs', stone: 'Labradorite', price: 16.9, stock: 5, ref: 'MC-C4', isNew: true, weight: 50 },
  // Bien-être
  { name: 'Pendule en améthyste', cat: 'bien-etre-protection', stone: 'Améthyste', price: 16.9, stock: 9, ref: 'MC-W1', short: 'Pendule facetté sur chaîne métal, pour la radiesthésie et la méditation.' },
  { name: 'Bâton de sauge blanche', cat: 'bien-etre-protection', stone: '', price: 6.9, stock: 30, ref: 'MC-W2', color: '#b9d4b0', short: 'Bâton de sauge blanche pour purifier votre intérieur et vos pierres.', weight: 40 },
  { name: 'Bol chantant népalais', cat: 'bien-etre-protection', stone: '', price: 49, stock: 4, ref: 'MC-W3', color: '#c8a05a', short: 'Bol chantant martelé à la main au Népal, livré avec son maillet et son coussin.', origin: 'Népal', weight: 600 },
  { name: 'Kit 7 chakras pierres roulées', cat: 'bien-etre-protection', stone: 'Mixte', price: 18.9, stock: 14, ref: 'MC-W4', short: 'Sept pierres roulées pour un premier pas en lithothérapie, avec notice.', weight: 120 },
  // Pièces exceptionnelles
  { name: 'Géode d’améthyste d’Uruguay', cat: 'pieces-exceptionnelles', stone: 'Améthyste', price: 189, compareAt: 220, stock: 1, ref: 'MC-X1', origin: 'Uruguay', featured: true, weight: 1800, short: 'Belle géode aux cristaux violet profond, pièce de collection.' },
  { name: 'Amas de cristal de roche', cat: 'pieces-exceptionnelles', stone: 'Cristal de roche', price: 129, stock: 1, ref: 'MC-X2', weight: 950, short: 'Amas naturel aux pointes limpides, parfait en pièce maîtresse.' },
  { name: 'Collier argent 925 & lapis-lazuli', cat: 'pieces-exceptionnelles', stone: 'Lapis-lazuli', price: 89, stock: 2, ref: 'MC-X3', weight: 18, featured: true, short: 'Collier en argent 925 serti d’un lapis-lazuli, réalisé dans notre atelier.' },
  { name: 'Pendentif argent 925 & labradorite', cat: 'pieces-exceptionnelles', stone: 'Labradorite', price: 74, stock: 2, ref: 'MC-X4', weight: 15, isNew: true, short: 'Pendentif en argent 925 mettant en valeur les reflets bleus d’une labradorite.' },
];

const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function describe(p: P, stoneName: string): { short: string; long: string } {
  const kind: Record<string, string> = {
    bracelets: `Bracelet élastique en perles de ${stoneName} naturelle de 8 mm, monté dans notre atelier. Convient à la plupart des poignets ; le réglage de taille est offert en boutique.`,
    'bagues-reglables': `Bague ajustable en acier inoxydable (hypoallergénique, ne noircit pas) sertie d’une ${stoneName}. Un seul modèle s’adapte à presque tous les doigts.`,
    pendentifs: `Pendentif en ${stoneName} naturelle avec sa bélière en métal. Chaque pierre étant naturelle, forme et nuances varient légèrement d’une pièce à l’autre.`,
    'galets-petits-prix': `Galet en ${stoneName} poli par culbutage. Une pierre à garder en poche, à poser sur son bureau ou à offrir.`,
    'galets-pieces-uniques': `Pierre polie en ${stoneName}, sélectionnée à la main. Vous recevez exactement la pièce photographiée : elle est unique.`,
    coeurs: `Cœur taillé dans une ${stoneName} naturelle, doux au toucher. Un cadeau simple et symbolique.`,
    'bien-etre-protection': p.short ?? '',
    'pieces-exceptionnelles': p.short ?? '',
  };
  const long = kind[p.cat] ?? '';
  return { short: p.short ?? long.split('. ')[0] + '.', long };
}

async function main() {
  for (const [i, c] of categories.entries()) {
    await pool.query(
      `insert into categories (slug, name, description, position, color, image_url) values ($1,$2,$3,$4,$5,$6)
       on conflict (slug) do update set name=$2, description=$3, position=$4, color=$5, image_url=$6`,
      [c.slug, c.name, c.description, i + 1, c.color, c.image],
    );
  }
  for (const s of stores) {
    const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.address}, ${s.postal_code} ${s.city}`)}`;
    await pool.query(
      `insert into stores (slug, name, address, postal_code, city, phone, description, maps_url, position, image_url, hours)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       on conflict (slug) do update set name=$2, address=$3, postal_code=$4, city=$5, phone=$6, description=$7, maps_url=$8, position=$9, image_url=$10, hours=$11`,
      [s.slug, s.name, s.address, s.postal_code, s.city, s.phone, s.description, maps, s.position, `/img/stores/${s.slug}.jpg`, JSON.stringify(s.hours)],
    );
  }
  const cats = new Map((await pool.query('select id, slug from categories')).rows.map((r) => [r.slug, r.id]));
  for (const p of products) {
    const st = STONES[p.stone] ?? STONES['']!;
    const d = describe(p, p.stone.toLowerCase() === p.stone ? p.stone : p.stone.charAt(0).toLowerCase() + p.stone.slice(1));
    const slug = p.slug ?? slugify(`${p.name}-${p.ref}`);
    await pool.query(
      `insert into products (ref, slug, name, short_description, description, category_id, stone, color, origin, properties,
         price_cents, compare_at_cents, stock, weight_g, image_url, images, featured, is_new, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,true)
       on conflict (slug) do update set ref=$1, name=$3, short_description=$4, description=$5, category_id=$6, stone=$7,
         color=$8, origin=$9, properties=$10, price_cents=$11, compare_at_cents=$12, weight_g=$14, image_url=$15,
         images=$16, featured=$17, is_new=$18`,
      [
        p.ref, slug, p.name, d.short, d.long, cats.get(p.cat), p.stone, p.color ?? st.color, p.origin ?? st.origin, st.props,
        Math.round(p.price * 100), p.compareAt ? Math.round(p.compareAt * 100) : null, p.stock, p.weight ?? 50,
        p.img ?? null, p.img ? [p.img] : [], !!p.featured, !!p.isNew,
      ],
    );
  }
  await pool.query(
    `insert into coupons (code, kind, value, min_subtotal_cents, starts_at, ends_at, description)
     values ('LIVOFFERT','free_shipping',0,1000,'2026-11-17T00:00:00+01','2026-11-30T23:59:59+01','Black Friday : frais de port offerts dès 10 € d’achat')
     on conflict (code) do update set kind=excluded.kind, min_subtotal_cents=excluded.min_subtotal_cents, starts_at=excluded.starts_at, ends_at=excluded.ends_at, description=excluded.description`,
  );
  await pool.query(
    `insert into promotions (slug, title, text, detail, code, cta_label, cta_url, note, starts_at, ends_at, position) values
     ('bf-port-offert','Black Friday — Frais de port offerts !','Profitez du Black Friday pour vous faire plaisir sans payer les frais de port !','À partir de 10 euros d’achat. Avec le code LIVOFFERT à inscrire dans la rubrique « Appliquer un coupon promotionnel ».','LIVOFFERT','J’en profite maintenant !','/boutique','Offre à durée limitée','2026-11-17T00:00:00+01','2026-11-30T23:59:59+01',1),
     ('bf-2e-50','Black Friday dans nos 3 magasins','1 article acheté, le 2e à −50 %','Du 17 novembre au 30 novembre 2026 — bijoux en pierres naturelles, galets énergétiques, pierres et minéraux.','','Trouver une boutique','/magasins','*Voir modalités en magasin, remise appliquée sur l’article le moins cher.','2026-11-17T00:00:00+01','2026-11-30T23:59:59+01',2)
     on conflict (slug) do update set title=excluded.title, text=excluded.text, detail=excluded.detail, code=excluded.code, cta_label=excluded.cta_label, cta_url=excluded.cta_url, note=excluded.note, starts_at=excluded.starts_at, ends_at=excluded.ends_at, position=excluded.position`,
  );
  console.log(`✓ Seeded ${categories.length} categories, ${stores.length} stores, ${products.length} products`);
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
