import { mkdir, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import express, { Router } from 'express';
import { config } from '../../config.js';

export const uploads = Router();

function sniff(b: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

// Raw binary body (Content-Type: image/*). No multipart, so no extra dependency.
uploads.post('/', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '10mb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) return res.status(400).json({ error: 'Image attendue (JPEG, PNG ou WebP, 10 Mo max)' });
  const ext = sniff(req.body);
  if (!ext) return res.status(400).json({ error: 'Format non reconnu : JPEG, PNG ou WebP uniquement' });
  await mkdir(config.uploadDir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${ext}`;
  await writeFile(join(config.uploadDir, name), req.body);
  res.status(201).json({ url: `/uploads/${name}` });
});
