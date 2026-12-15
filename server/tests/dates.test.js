const test = require('node:test');
const assert = require('node:assert/strict');
const { reportRange, isValidDate, todayStr } = require('../src/utils/dates');

test('daily range is the selected date only', () => {
  assert.deepEqual(reportRange('daily', '2026-10-15'), { from: '2026-10-15', to: '2026-10-15' });
});

test('month-to-date runs from the 1st to the selected date', () => {
  assert.deepEqual(reportRange('month-to-date', '2026-10-15'), { from: '2026-10-01', to: '2026-10-15' });
});

test('monthly is the whole previous month (assignment example)', () => {
  assert.deepEqual(reportRange('monthly', '2026-10-15'), { from: '2026-09-01', to: '2026-09-30' });
});

test('monthly handles January -> previous December', () => {
  assert.deepEqual(reportRange('monthly', '2027-01-10'), { from: '2026-12-01', to: '2026-12-31' });
});

test('monthly handles leap-year February and 31-day months', () => {
  assert.deepEqual(reportRange('monthly', '2028-03-05'), { from: '2028-02-01', to: '2028-02-29' });
  assert.deepEqual(reportRange('monthly', '2026-08-31'), { from: '2026-07-01', to: '2026-07-31' });
});

test('isValidDate rejects impossible and badly formatted dates', () => {
  assert.equal(isValidDate('2026-02-30'), false);
  assert.equal(isValidDate('15-10-2026'), false);
  assert.equal(isValidDate(undefined), false);
  assert.equal(isValidDate('2026-10-15'), true);
});

test('todayStr formats a local date', () => {
  assert.equal(todayStr(new Date(2026, 0, 5)), '2026-01-05');
});
