const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const { todayStr, isValidDate } = require('../utils/dates');
const { SLOTS, MAX_PER_DAY, duplicateMessage, maxPerDayMessage, validateReading } = require('../utils/validation');

const router = express.Router();
router.use(auth);

const COLUMNS = 'id, reading_date AS date, slot, value';
const SLOT_ORDER = `array_position(ARRAY['morning','after_breakfast','after_lunch','after_dinner'], slot)`;
const withLabel = (r) => ({ ...r, slotLabel: SLOTS[r.slot] });

// Database-dependent rules. excludeId lets an edit ignore the reading being edited.
async function findConflict(userId, { date, slot }, excludeId = 0) {
  const dup = await db.query(
    'SELECT 1 FROM readings WHERE user_id = $1 AND reading_date = $2 AND slot = $3 AND id <> $4',
    [userId, date, slot, excludeId]);
  if (dup.rowCount) return duplicateMessage(slot);

  const cnt = await db.query(
    'SELECT COUNT(*)::int AS n FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3',
    [userId, date, excludeId]);
  if (cnt.rows[0].n >= MAX_PER_DAY) return maxPerDayMessage;
  return null;
}

const badRequest = (res, errors) => res.status(400).json({ error: Object.values(errors)[0], errors });

// GET /api/readings?date=YYYY-MM-DD&page=1&limit=20
router.get('/', async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const params = [req.userId];
  let where = 'user_id = $1';
  if (req.query.date) {
    if (!isValidDate(req.query.date)) return res.status(400).json({ error: 'Please choose a valid date.' });
    params.push(req.query.date);
    where += ` AND reading_date = $${params.length}`;
  }
  const total = (await db.query(`SELECT COUNT(*)::int AS n FROM readings WHERE ${where}`, params)).rows[0].n;
  const { rows } = await db.query(
    `SELECT ${COLUMNS} FROM readings WHERE ${where}
     ORDER BY reading_date DESC, ${SLOT_ORDER} LIMIT ${limit} OFFSET ${(page - 1) * limit}`, params);
  res.json({ data: rows.map(withLabel), page, limit, total });
});

router.post('/', async (req, res) => {
  const { errors, clean } = validateReading(req.body || {}, todayStr());
  if (Object.keys(errors).length) return badRequest(res, errors);

  const conflict = await findConflict(req.userId, clean);
  if (conflict) return res.status(409).json({ error: conflict });

  try {
    const { rows } = await db.query(
      `INSERT INTO readings (user_id, reading_date, slot, value) VALUES ($1,$2,$3,$4) RETURNING ${COLUMNS}`,
      [req.userId, clean.date, clean.slot, clean.value]);
    res.status(201).json(withLabel(rows[0]));
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: duplicateMessage(clean.slot) }); // two requests raced
    throw e;
  }
});

router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = Number.isInteger(id)
    ? await db.query('SELECT 1 FROM readings WHERE id = $1 AND user_id = $2', [id, req.userId])
    : { rowCount: 0 };
  if (!existing.rowCount) return res.status(404).json({ error: 'Reading not found.' });

  const { errors, clean } = validateReading(req.body || {}, todayStr());
  if (Object.keys(errors).length) return badRequest(res, errors);

  const conflict = await findConflict(req.userId, clean, id);
  if (conflict) return res.status(409).json({ error: conflict });

  try {
    const { rows } = await db.query(
      `UPDATE readings SET reading_date = $1, slot = $2, value = $3 WHERE id = $4 AND user_id = $5 RETURNING ${COLUMNS}`,
      [clean.date, clean.slot, clean.value, id, req.userId]);
    res.json(withLabel(rows[0]));
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: duplicateMessage(clean.slot) });
    throw e;
  }
});

router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const r = Number.isInteger(id)
    ? await db.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [id, req.userId])
    : { rowCount: 0 };
  if (!r.rowCount) return res.status(404).json({ error: 'Reading not found.' });
  res.status(204).end();
});

module.exports = router;
