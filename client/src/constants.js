export const SLOTS = [
  { key: 'morning', label: 'Morning (fasting)' },
  { key: 'after_breakfast', label: 'After breakfast' },
  { key: 'after_lunch', label: 'After lunch' },
  { key: 'after_dinner', label: 'After dinner' },
];

// Local "YYYY-MM-DD" (not toISOString, which is UTC and can show the wrong day).
export function today(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const fmt = (s, withYear) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });
};
export const formatDate = (s) => fmt(s, true);
export const formatRange = (from, to) => (from === to ? fmt(to, true) : `${fmt(from, false)} – ${fmt(to, true)}`);

// Colour hint only (common targets). Not medical advice.
export function levelOf(value) {
  if (value < 70) return 'low';
  if (value > 180) return 'high';
  return 'ok';
}
