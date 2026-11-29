import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { hashPassword, readNamedCookie, sha, verifyPassword } from '../../auth.js';
import { config } from '../../config.js';
import { query } from '../../db.js';

const COOKIE = 'mc_admin';
const MAX_AGE_MS = 14 * 24 * 3600 * 1000;

export interface AdminUser { id: number; email: string; name: string }
export type AdminRequest = Request & { admin: AdminUser };
export const adminOf = (req: Request) => (req as AdminRequest).admin;

/** Create the first admin from ADMIN_EMAIL / ADMIN_PASSWORD (only if that e-mail has no account yet). */
export async function ensureBootstrapAdmin() {
  const { rows } = await query('select count(*)::int as n from admins');
  if (config.adminEmail && config.adminPassword.length >= 8) {
    const exists = await query('select 1 from admins where email = $1', [config.adminEmail]);
    if (!exists.rowCount) {
      await query('insert into admins (email, name, password_hash) values ($1, $2, $3)', [
        config.adminEmail, 'Administrateur', await hashPassword(config.adminPassword),
      ]);
      console.log(`✓ Admin account created: ${config.adminEmail}`);
    }
  } else if (rows[0].n === 0) {
    console.warn('! No admin account: set ADMIN_EMAIL and ADMIN_PASSWORD (min. 8 characters) and restart');
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = readNamedCookie(req, COOKIE);
  if (token) {
    const { rows } = await query(
      `select a.id, a.email, a.name from admin_sessions s join admins a on a.id = s.admin_id
       where s.token_hash = $1 and s.expires_at > now()`,
      [sha(token)],
    );
    if (rows[0]) {
      (req as AdminRequest).admin = rows[0];
      return next();
    }
  }
  res.status(401).json({ error: 'Connexion requise' });
}

export const sessionRouter = Router();

const loginLimit = rateLimit({
  windowMs: 15 * 60_000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' },
});

const loginSchema = z.object({ email: z.string().trim().toLowerCase(), password: z.string().min(1).max(200) });
sessionRouter.post('/login', loginLimit, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'E-mail ou mot de passe incorrect' });
  const { rows } = await query('select * from admins where email = $1', [parsed.data.email]);
  const a = rows[0];
  // verify even when the account is unknown, to keep timing similar
  const ok = await verifyPassword(parsed.data.password, a?.password_hash ?? 'scrypt$AAAA$AAAA');
  if (!a || !ok) return res.status(401).json({ error: 'E-mail ou mot de passe incorrect' });
  const token = randomBytes(32).toString('base64url');
  await query(`insert into admin_sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + interval '14 days')`, [sha(token), a.id]);
  await query('update admins set last_login_at = now() where id = $1', [a.id]);
  await query('delete from admin_sessions where expires_at < now()');
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: config.isProd, path: '/', maxAge: MAX_AGE_MS });
  res.json({ id: a.id, email: a.email, name: a.name });
});

sessionRouter.post('/logout', async (req, res) => {
  const token = readNamedCookie(req, COOKIE);
  if (token) await query('delete from admin_sessions where token_hash = $1', [sha(token)]);
  res.clearCookie(COOKIE, { path: '/' });
  res.json({ ok: true });
});

sessionRouter.get('/me', requireAdmin, (req, res) => res.json(adminOf(req)));

const pwSchema = z.object({ current: z.string().min(1), next: z.string().min(8, 'Au moins 8 caractères').max(200) });
sessionRouter.put('/me/password', requireAdmin, async (req, res) => {
  const parsed = pwSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' });
  const me = adminOf(req);
  const { rows } = await query('select password_hash from admins where id = $1', [me.id]);
  if (!(await verifyPassword(parsed.data.current, rows[0].password_hash))) return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
  await query('update admins set password_hash = $2 where id = $1', [me.id, await hashPassword(parsed.data.next)]);
  // sign out every other session of this account
  const token = readNamedCookie(req, COOKIE);
  await query('delete from admin_sessions where admin_id = $1 and token_hash <> $2', [me.id, sha(token ?? '')]);
  res.json({ ok: true });
});
