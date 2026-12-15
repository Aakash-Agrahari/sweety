const fs = require('fs');
const path = require('path');
const db = require('./db');

(async () => {
  await db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  console.log('Database schema is ready.');
  await db.pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
