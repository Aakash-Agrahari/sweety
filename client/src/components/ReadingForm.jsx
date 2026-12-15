import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SLOTS } from '../constants.js';

export default function ReadingForm({ date, editing, onSaved, onCancel }) {
  const empty = { date, slot: 'morning', value: '' };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Follow the selected date, and load the reading when "Edit" is pressed.
  useEffect(() => {
    setForm(editing ? { date: editing.date, slot: editing.slot, value: String(editing.value) } : { ...empty, date });
    setError('');
  }, [date, editing]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const saved = editing
        ? await api(`/readings/${editing.id}`, { method: 'PUT', body: form })
        : await api('/readings', { method: 'POST', body: form });
      setForm({ ...form, value: '' });
      onSaved(saved);
    } catch (err) {
      setError(err.message); // the API sends the exact message for each failed rule
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel" noValidate aria-label="Reading form">
      <h2>{editing ? 'Edit reading' : 'Add a reading'}</h2>
      <div className="row">
        <label>Date<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
        <label>Time slot
          <select value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
            {SLOTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
        <label>Glucose (mg/dl)
          <input inputMode="numeric" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 110" />
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={busy}>{editing ? 'Save changes' : 'Add reading'}</button>
        {editing && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
