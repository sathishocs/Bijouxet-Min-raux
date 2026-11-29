import type { Request, Response } from 'express';
import type { ZodType } from 'zod';

/** Parse a body with zod; on failure answer 400 with the first message and return null. */
export function parseBody<T>(schema: ZodType<T>, req: Request, res: Response): T | null {
  const parsed = schema.safeParse(req.body);
  if (parsed.success) return parsed.data;
  const first = parsed.error.issues[0];
  res.status(400).json({ error: first ? `${first.path.join('.') || 'Requête'} : ${first.message}` : 'Requête invalide' });
  return null;
}

export const intParam = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

export const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === '23505';
export const isFkViolation = (e: unknown) => (e as { code?: string })?.code === '23503';

/** Escape a CSV cell (and neutralise spreadsheet formulas). */
export function csvCell(v: unknown): string {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export const toCsv = (rows: unknown[][]) => '﻿' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
