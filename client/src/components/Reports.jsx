import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { formatRange, levelOf } from '../constants.js';

const REPORTS = [
  { type: 'daily', title: 'Daily' },
  { type: 'month-to-date', title: 'Month to date' },
  { type: 'monthly', title: 'Previous month' },
];

function ReportCard({ title, report }) {
  return (
    <section className="panel report">
      <h3>{title}</h3>
      <p className="range">{formatRange(report.from, report.to)}</p>
      {report.count === 0 ? (
        <p className="empty">No readings in this period yet.</p>
      ) : (
        <dl className="stats">
          <div><dt>Highest</dt><dd className={levelOf(report.highest)}>{report.highest}</dd></div>
          <div><dt>Lowest</dt><dd className={levelOf(report.lowest)}>{report.lowest}</dd></div>
          <div><dt>Average</dt><dd>{report.average.toFixed(1)}</dd></div>
          <div><dt>Readings</dt><dd>{report.count}</dd></div>
        </dl>
      )}
      {report.readings?.length > 0 && (
        <ul className="mini">
          {report.readings.map((r) => (
            <li key={r.id}><span>{r.slotLabel}</span><strong className={levelOf(r.value)}>{r.value}</strong></li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Reports({ date, version }) {
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setError('');
    Promise.all(REPORTS.map((r) => api(`/reports/${r.type}?date=${date}`)))
      .then((res) => !cancelled && setReports(res))
      .catch((e) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [date, version]);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!reports) return <p className="empty">Loading reports…</p>;
  return REPORTS.map((r, i) => <ReportCard key={r.type} title={r.title} report={reports[i]} />);
}
