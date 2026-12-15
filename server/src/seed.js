const bcrypt = require('bcryptjs');
const db = require('./db');
const { todayStr } = require('./utils/dates');

const SLOTS = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'];
const BASE = [105, 150, 135, 140];

(async () => {
  const hash = await bcrypt.hash('Demo@1234', 10);
  await db.query(
    `INSERT INTO users (name, email, password_hash) VALUES ('Demo Patient', 'demo@sweety.app', $1)
     ON CONFLICT (email) DO NOTHING`, [hash]);
  const { rows } = await db.query(`SELECT id FROM users WHERE email = 'demo@sweety.app'`);
  const userId = rows[0].id;

  let count = 0;
  for (let i = 0; i <= 45; i++) {            // last 46 days, a few slots skipped to look realistic
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = todayStr(d);
    for (let s = 0; s < SLOTS.length; s++) {
      if ((i + s) % 5 === 0) continue;
      const value = BASE[s] + ((i * 7 + s * 13) % 40) - 15;
      const r = await db.query(
        `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1,$2,$3,$4)
         ON CONFLICT (user_id, reading_date, slot) DO NOTHING`, [userId, date, SLOTS[s], value]);
      count += r.rowCount;
    }
  }
  console.log(`Seeded demo user (demo@sweety.app / Demo@1234) with ${count} new readings.`);
  await db.pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
