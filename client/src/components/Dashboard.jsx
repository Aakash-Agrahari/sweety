import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { today } from '../constants.js';
import ReadingForm from './ReadingForm.jsx';
import ReadingList from './ReadingList.jsx';
import Reports from './Reports.jsx';

export default function Dashboard({ user, onLogout }) {
  const [date, setDate] = useState(today());
  const [readings, setReadings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0); // bump to refetch list + reports after any change

  useEffect(() => {
    api(`/readings?date=${date}`)
      .then((r) => setReadings(r.data))
      .catch((e) => e.status === 401 && onLogout());
  }, [date, version]); // eslint-disable-line react-hooks/exhaustive-deps

  const changed = () => setVersion((v) => v + 1);

  return (
    <>
      <header className="topbar">
        <h1 className="brand">Sweety</h1>
        <div><span>{user.name}</span><button className="link" onClick={onLogout}>Log out</button></div>
      </header>
      <main className="layout">
        <div className="col">
          <label className="datepick">Viewing date
            <input type="date" value={date} max={today()} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </label>
          <ReadingForm
            date={date}
            editing={editing}
            onCancel={() => setEditing(null)}
            onSaved={(saved) => { setEditing(null); setDate(saved.date); changed(); }}
          />
          <ReadingList date={date} readings={readings} onEdit={setEditing} onChanged={() => { setEditing(null); changed(); }} />
        </div>
        <div className="col"><Reports date={date} version={version} /></div>
      </main>
    </>
  );
}
