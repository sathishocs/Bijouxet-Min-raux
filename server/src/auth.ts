import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { NextFunction, Request, Response } from 'express';
import { config } from './config.js';
import { query } from './db.js';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = 'mc_session';
const MAX_AGE_S = 30 * 24 * 3600;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, saltB64, hashB64] = stored.split('$');
  if (alg !== 'scrypt' || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, 'base64');
  const actual = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const sha = (s: string) => createHash('sha256').update(s).digest('hex');

export interface SessionUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export function readNamedCookie(req: Request, name: string): string | null {
  const raw = req.headers.cookie;
  if (!raw) return null;
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}
const readCookie = (req: Request) => readNamedCookie(req, COOKIE);

export async function createSession(res: Response, userId: number) {
  const token = randomBytes(32).toString('base64url');
  await query(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + interval '30 days')`, [sha(token), userId]);
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: config.isProd, path: '/', maxAge: MAX_AGE_S * 1000 });
}

export async function destroySession(req: Request, res: Response) {
  const token = readCookie(req);
  if (token) await query('delete from sessions where token_hash = $1', [sha(token)]);
  res.clearCookie(COOKIE, { path: '/' });
}

export async function getUser(req: Request): Promise<SessionUser | null> {
  const token = readCookie(req);
  if (!token) return null;
  const { rows } = await query(
    `select u.id, u.email, u.first_name, u.last_name, u.phone
     from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [sha(token)],
  );
  const u = rows[0];
  return u ? { id: u.id, email: u.email, firstName: u.first_name, lastName: u.last_name, phone: u.phone } : null;
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Connexion requise' });
  (req as Request & { user: SessionUser }).user = user;
  next();
}
