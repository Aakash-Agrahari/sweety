import { useState } from 'react';
import { api } from '../api.js';
import { formatDate, levelOf } from '../constants.js';

export default function ReadingList({ date, readings, onEdit, onChanged }) {
  const [error, setError] = useState('');

  async function remove(r) {
    if (!window.confirm(`Delete the ${r.slotLabel} reading of ${r.value} mg/dl?`)) return;
    setError('');
    try {
      await api(`/readings/${r.id}`, { method: 'DELETE' });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel">
      <h2>Readings for {formatDate(date)}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {readings.length === 0 ? (
        <p className="empty">Nothing logged for this day yet. Add your first reading above.</p>
      ) : (
        <ul className="readings">
          {readings.map((r) => (
            <li key={r.id}>
              <span className="slot">{r.slotLabel}</span>
              <span className={`value ${levelOf(r.value)}`}>{r.value} <small>mg/dl</small></span>
              <span className="row-actions">
                <button className="link" onClick={() => onEdit(r)}>Edit</button>
                <button className="link danger" onClick={() => remove(r)}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
