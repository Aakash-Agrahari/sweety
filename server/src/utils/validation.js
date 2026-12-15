const { isValidDate, todayStr } = require('./dates');

const SLOTS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};
const SLOT_KEYS = Object.keys(SLOTS);
const MAX_PER_DAY = 4;

const article = (label) => (/^[aeiou]/i.test(label) ? 'an' : 'a');
const duplicateMessage = (slot) => `You already have ${article(SLOTS[slot])} ${SLOTS[slot]} reading for this date.`;
const maxPerDayMessage = `You can add only ${MAX_PER_DAY} readings per day.`;

// Pure checks that need no database. Database checks (duplicate slot, max per day) live in the route.
function validateReading(input, today = todayStr()) {
  const errors = {};
  const raw = input.value;
  let value;

  if (raw === undefined || raw === null || String(raw).trim() === '') {
    errors.value = 'Please enter a glucose value.';
  } else {
    const n = Number(String(raw).trim());
    if (!Number.isInteger(n) || n < 40 || n > 600) errors.value = 'Value must be between 40 and 600 mg/dl.';
    else value = n;
  }

  if (!isValidDate(input.date)) errors.date = 'Please choose a valid date.';
  else if (input.date > today) errors.date = 'Date cannot be in the future.';

  if (!SLOT_KEYS.includes(input.slot)) errors.slot = 'Please choose a time slot.';

  return { errors, clean: { date: input.date, slot: input.slot, value } };
}

function validateRegistration({ name, email, password } = {}) {
  const errors = {};
  if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Please enter your name.';
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Please enter a valid email address.';
  if (typeof password !== 'string' || password.length < 8) errors.password = 'Password must be at least 8 characters.';
  return errors;
}

module.exports = { SLOTS, SLOT_KEYS, MAX_PER_DAY, duplicateMessage, maxPerDayMessage, validateReading, validateRegistration };
