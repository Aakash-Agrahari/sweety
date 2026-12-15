// All dates are plain "YYYY-MM-DD" strings so time zones never shift a reading to another day.
const pad = (n) => String(n).padStart(2, '0');

function todayStr(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function isValidDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

// Returns { from, to } (inclusive) for a report type and the selected date.
function reportRange(type, date) {
  const [y, m] = date.split('-').map(Number);
  if (type === 'daily') return { from: date, to: date };
  if (type === 'month-to-date') return { from: `${y}-${pad(m)}-01`, to: date };
  if (type === 'monthly') {
    const py = m === 1 ? y - 1 : y;
    const pm = m === 1 ? 12 : m - 1;
    const lastDay = new Date(Date.UTC(py, pm, 0)).getUTCDate(); // day 0 of next month = last day of pm
    return { from: `${py}-${pad(pm)}-01`, to: `${py}-${pad(pm)}-${pad(lastDay)}` };
  }
  throw new Error(`Unknown report type: ${type}`);
}

module.exports = { todayStr, isValidDate, reportRange };
