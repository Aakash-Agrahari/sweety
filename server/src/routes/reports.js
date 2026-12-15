const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const { todayStr, isValidDate, reportRange } = require('../utils/dates');
const { summarize } = require('../utils/stats');
const { SLOTS } = require('../utils/validation');

const router = express.Router();
router.use(auth);

const TYPES = ['daily', 'month-to-date', 'monthly'];

// GET /api/reports/:type?date=YYYY-MM-DD   (type: daily | month-to-date | monthly)
router.get('/:type', async (req, res) => {
  const { type } = req.params;
  if (!TYPES.includes(type)) return res.status(404).json({ error: 'Unknown report type.' });

  const date = req.query.date || todayStr();
  if (!isValidDate(date)) return res.status(400).json({ error: 'Please choose a valid date.' });
  if (date > todayStr()) return res.status(400).json({ error: 'Date cannot be in the future.' });

  const { from, to } = reportRange(type, date);
  const { rows } = await db.query(
    `SELECT id, reading_date AS date, slot, value FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, array_position(ARRAY['morning','after_breakfast','after_lunch','after_dinner'], slot)`,
    [req.userId, from, to]);

  const body = { type, from, to, ...summarize(rows.map((r) => r.value)) };
  if (type === 'daily') body.readings = rows.map((r) => ({ ...r, slotLabel: SLOTS[r.slot] }));
  res.json(body);
});

module.exports = router;
