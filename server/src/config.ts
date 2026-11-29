import 'dotenv/config';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const config = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ?? 'postgres://bijoux:bijoux_dev_pw@127.0.0.1:5440/bijoux',
  siteUrl: (process.env.SITE_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  /** First admin account, created at startup if it does not exist yet (password is only used at creation). */
  adminEmail: (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
  uploadDir: process.env.UPLOAD_DIR ?? join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'uploads'),
  isProd: process.env.NODE_ENV === 'production',
};

/**
 * Shipping rules (EUR cents). ASSUMPTIONS — confirm real Colissimo prices with the client.
 * The old site charged by weight; flat rates + free-shipping threshold keep checkout simple.
 */
export const SHIPPING = {
  colissimo: { label: 'Colissimo suivi — France', cents: 490, freeFromCents: 6000 },
  europe: { label: 'Colissimo — Europe & Suisse', cents: 990, freeFromCents: 15000 },
  pickup: { label: 'Retrait en magasin', cents: 0, freeFromCents: 0 },
} as const;

export type ShippingMethod = keyof typeof SHIPPING;

export function shippingCost(method: ShippingMethod, subtotalCents: number): number {
  const rule = SHIPPING[method];
  if (rule.cents === 0) return 0;
  return subtotalCents >= rule.freeFromCents ? 0 : rule.cents;
}

export const EUROPE_COUNTRIES = [
  'BE', 'LU', 'CH', 'DE', 'ES', 'IT', 'NL', 'PT', 'AT', 'IE', 'DK', 'SE', 'FI', 'PL', 'CZ', 'GR',
];
