import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pool } from './db.js';

const here = dirname(fileURLToPath(import.meta.url));
const sql = readFileSync(join(here, '..', 'sql', 'schema.sql'), 'utf8');
await pool.query(sql);
console.log('✓ Schema applied');
await pool.end();
