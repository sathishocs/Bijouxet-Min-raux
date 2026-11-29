import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { rateLimit } from 'express-rate-limit';
import { config } from './config.js';
import { catalog } from './routes/catalog.js';
import { checkout, stripeWebhook, sweepStaleOrders, stripe } from './routes/checkout.js';
import { misc } from './routes/misc.js';
import { admin } from './routes/admin/index.js';
import { ensureBootstrapAdmin } from './routes/admin/session.js';
import { account } from './routes/account.js';
import { seo } from './routes/seo.js';
import { legacyRedirects } from './redirects.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:'],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        formAction: ["'self'", 'https://checkout.stripe.com'],
        frameSrc: ["'self'", 'https://www.google.com'],
      },
    },
  }),
);
app.use(compression());
if (!config.isProd) app.use(cors({ origin: config.siteUrl }));

// Stripe needs the raw body for signature verification → before express.json()
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), stripeWebhook);
app.use(express.json({ limit: '50kb' }));

const tooMany = { error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' };
const strict = rateLimit({ windowMs: 15 * 60_000, limit: 30, standardHeaders: true, legacyHeaders: false, message: tooMany });
app.use('/api/checkout', strict);
app.use('/api/contact', strict);
app.use('/api/newsletter', strict);
app.use('/api/admin', rateLimit({ windowMs: 15 * 60_000, limit: 300, standardHeaders: true, legacyHeaders: false, message: tooMany }));

app.get('/api/health', (_req, res) => res.json({ ok: true, payments: stripe ? 'stripe' : 'demo' }));
app.use('/api', catalog);
app.use('/api', checkout);
app.use('/api', misc);
app.use('/api', account);
app.use('/api/admin', admin);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

app.use(seo);
app.use(legacyRedirects);

// Serve the built React app in production
const here = dirname(fileURLToPath(import.meta.url));
// Images uploaded from the back-office
app.use('/uploads', express.static(config.uploadDir, { maxAge: '30d', immutable: true, index: false, fallthrough: false }));
const clientDist = join(here, '..', '..', 'client', 'dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '1h', index: false }));
  app.get('/{*splat}', (_req, res) => res.sendFile(join(clientDist, 'index.html')));
}

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.status && err.status < 500) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Une erreur est survenue. Veuillez réessayer.' });
});

await ensureBootstrapAdmin();
app.listen(config.port, () => {
  console.log(`API on http://localhost:${config.port}  (payments: ${stripe ? 'Stripe' : 'DEMO mode'})`);
});
setInterval(() => sweepStaleOrders().catch((e) => console.error('sweep', e)), 10 * 60_000).unref();
