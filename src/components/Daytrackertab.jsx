import { useState } from 'react';
import { daysSince, isoDaysAgo, todayIso, fmtDate } from '../lib/format.js';
import { TrashIcon } from './Icons.jsx';

const PRESETS = [
  { label: 'Today', days: 0 },
  { label: '1 week ago', days: 7 },
  { label: '1 month ago', days: 30 },
  { label: '3 months ago', days: 90 },
  { label: '6 months ago', days: 180 },
  { label: '1 year ago', days: 365 },
];

export default function DayTrackerTab({ trackers, addTracker, deleteTracker }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayIso());

  function submit() {
    if (!title.trim() || !date) return;
    addTracker(title.trim(), date);
    setTitle('');
    setDate(todayIso());
  }

  return (
    <>
      <div className="section-head">
        <div className="section-title">Day Tracker</div>
        <div className="section-desc">Add anything you started, pick when it began — even months back — and watch the day count climb.</div>
      </div>

      <div className="tracker-add">
        <input
          type="text"
          placeholder="e.g. No sugar, Learning guitar, New job…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <input type="date" value={date} max={todayIso()} onChange={(e) => setDate(e.target.value)} />
        <button className="btn-primary" style={{ width: 'auto' }} onClick={submit}>Add</button>
      </div>

      <div className="preset-row">
        {PRESETS.map((p) => (
          <button key={p.label} className="preset-btn" onClick={() => setDate(isoDaysAgo(p.days))}>
            {p.label}
          </button>
        ))}
      </div>

      {trackers.length ? (
        <div className="tracker-grid">
          {trackers.map((t) => (
            <div key={t.id} className="tracker-card">
              <button className="del-x" style={{ position: 'absolute', top: 16, right: 14 }} onClick={() => deleteTracker(t.id)}><TrashIcon /></button>
              <div className="tracker-title">{t.title}</div>
              <div className="tracker-days mono">Day {daysSince(t.start_date)}</div>
              <div className="tracker-since">since {fmtDate(t.start_date)}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">Nothing tracked yet — add something above, with the date it started.</div>
      )}
    </>
  );
}
