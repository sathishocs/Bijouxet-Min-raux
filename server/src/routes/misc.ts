import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';

export const misc = Router();

const newsletterSchema = z.object({ email: z.email().max(200) });
misc.post('/newsletter', async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Adresse e-mail invalide' });
  await query('insert into newsletter_subscribers (email) values ($1) on conflict do nothing', [
    parsed.data.email.toLowerCase(),
  ]);
  res.json({ ok: true });
});

const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  subject: z.string().trim().max(200).default(''),
  message: z.string().trim().min(5).max(4000),
});
misc.post('/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Veuillez vérifier les champs du formulaire' });
  const d = parsed.data;
  await query('insert into contact_messages (name, email, subject, message) values ($1,$2,$3,$4)', [
    d.name,
    d.email,
    d.subject,
    d.message,
  ]);
  res.json({ ok: true });
});
