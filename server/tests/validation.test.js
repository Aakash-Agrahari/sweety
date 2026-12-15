const test = require('node:test');
const assert = require('node:assert/strict');
const { validateReading, validateRegistration, duplicateMessage, maxPerDayMessage } = require('../src/utils/validation');

const TODAY = '2026-10-15';
const ok = { date: '2026-10-15', slot: 'morning', value: 110 };

test('a valid reading has no errors', () => {
  assert.deepEqual(validateReading(ok, TODAY).errors, {});
});

test('value is required', () => {
  for (const value of [undefined, null, '', '   ']) {
    assert.equal(validateReading({ ...ok, value }, TODAY).errors.value, 'Please enter a glucose value.');
  }
});

test('value must be a whole number between 40 and 600', () => {
  const msg = 'Value must be between 40 and 600 mg/dl.';
  for (const value of [39, 601, 99.5, 'abc', -5]) {
    assert.equal(validateReading({ ...ok, value }, TODAY).errors.value, msg, `value ${value}`);
  }
  for (const value of [40, 600, '120']) {
    assert.equal(validateReading({ ...ok, value }, TODAY).errors.value, undefined, `value ${value}`);
  }
});

test('date cannot be in the future, but today is fine', () => {
  assert.equal(validateReading({ ...ok, date: '2026-10-16' }, TODAY).errors.date, 'Date cannot be in the future.');
  assert.equal(validateReading({ ...ok, date: TODAY }, TODAY).errors.date, undefined);
});

test('slot must be one of the four slots', () => {
  assert.ok(validateReading({ ...ok, slot: 'midnight' }, TODAY).errors.slot);
});

test('duplicate and max-per-day messages match the spec', () => {
  assert.equal(duplicateMessage('after_lunch'), 'You already have an After lunch reading for this date.');
  assert.equal(maxPerDayMessage, 'You can add only 4 readings per day.');
});

test('registration validation', () => {
  assert.deepEqual(validateRegistration({ name: 'Asha', email: 'a@b.co', password: 'longenough' }), {});
  const errs = validateRegistration({ name: '', email: 'nope', password: 'short' });
  assert.ok(errs.name && errs.email && errs.password);
});
