import type { ShippingMethod } from './config.js';

export interface CouponRow {
  id: number;
  code: string;
  kind: 'free_shipping' | 'percent' | 'fixed';
  value: number;
  min_subtotal_cents: number;
  starts_at: Date | null;
  ends_at: Date | null;
  max_uses: number | null;
  used_count: number;
  active: boolean;
  description: string;
}

export type CouponResult =
  | { ok: true; coupon: CouponRow; discountCents: number; freeShipping: boolean }
  | { ok: false; error: string };

const eur = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`;

/** Pure rules check — the caller loads the coupon row (and locks it when redeeming). */
export function evaluateCoupon(
  coupon: CouponRow | undefined,
  subtotalCents: number,
  method: ShippingMethod,
  now = new Date(),
): CouponResult {
  if (!coupon || !coupon.active) return { ok: false, error: 'Code promo invalide' };
  if (coupon.starts_at && now < coupon.starts_at) return { ok: false, error: 'Ce code n’est pas encore valable' };
  if (coupon.ends_at && now > coupon.ends_at) return { ok: false, error: 'Ce code promo a expiré' };
  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) return { ok: false, error: 'Ce code a atteint sa limite d’utilisation' };
  if (subtotalCents < coupon.min_subtotal_cents) {
    return { ok: false, error: `Code valable dès ${eur(coupon.min_subtotal_cents)} d’achat` };
  }
  if (coupon.kind === 'free_shipping') {
    if (method === 'pickup') return { ok: false, error: 'Ce code offre la livraison : choisissez une livraison à domicile' };
    return { ok: true, coupon, discountCents: 0, freeShipping: true };
  }
  const raw = coupon.kind === 'percent' ? Math.round((subtotalCents * coupon.value) / 100) : coupon.value;
  const discountCents = Math.max(0, Math.min(raw, subtotalCents));
  return { ok: true, coupon, discountCents, freeShipping: false };
}
