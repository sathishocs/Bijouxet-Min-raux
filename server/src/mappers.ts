export function mapProduct(r: any) {
  return {
    id: r.id as number,
    ref: r.ref as string,
    slug: r.slug as string,
    name: r.name as string,
    shortDescription: r.short_description as string,
    description: r.description as string,
    category: { slug: r.category_slug as string, name: r.category_name as string },
    stone: r.stone as string,
    color: r.color as string,
    origin: r.origin as string,
    properties: r.properties as string[],
    priceCents: r.price_cents as number,
    compareAtCents: (r.compare_at_cents ?? null) as number | null,
    stock: r.stock as number,
    weightG: r.weight_g as number,
    imageUrl: (r.image_url ?? null) as string | null,
    images: r.images as string[],
    featured: r.featured as boolean,
    isNew: r.is_new as boolean,
  };
}

export const PRODUCT_SELECT = `
  select p.*, c.slug as category_slug, c.name as category_name
  from products p join categories c on c.id = p.category_id`;
