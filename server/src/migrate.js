import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import db from './db.js';

const schema = fs.readFileSync(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8');

try {
  await db.query(schema);
  console.log('Database schema is ready.');
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await db.pool.end();
}
