import { useState, useEffect, useRef } from 'react';
import { fmtTime, liveSeconds } from '../lib/format.js';
import { TrashIcon } from './Icons.jsx';

export default function TimerTab({ timers, addTimer, toggleTimer, deleteTimer }) {
  const [name, setName] = useState('');
  const [, forceTick] = useState(0);
  const hasRunning = timers.some((t) => t.running);

  useEffect(() => {
    if (!hasRunning) return;
    const id = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [hasRunning]);

  function submit() {
    if (!name.trim()) return;
    addTimer(name.trim());
    setName('');
  }

  return (
    <>
      <div className="section-head">
        <div className="section-title">Activity Timer</div>
        <div className="section-desc">Track time spent on any activity — start, stop, and see the running total, synced across devices in real time.</div>
      </div>
      <div className="timer-add">
        <input type="text" placeholder="e.g. Deep work, Reading, Workout…" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <button className="btn-primary" style={{ width: 'auto' }} onClick={submit}>Add activity</button>
      </div>

      {timers.length ? (
        <div className="timer-grid">
          {timers.map((t) => (
            <div key={t.id} className={`timer-card ${t.running ? 'running' : ''}`}>
              <button className="del-x timer-del" onClick={() => deleteTimer(t.id)}><TrashIcon /></button>
              <div className="timer-name">{t.name}</div>
              <div className="timer-clock mono">{fmtTime(liveSeconds(t))}</div>
              <div className="timer-status"><span className="dot"></span>{t.running ? 'Running' : 'Paused'}</div>
              <div className="timer-actions">
                <button className={`btn-toggle ${t.running ? 'stop' : ''}`} onClick={() => toggleTimer(t)}>
                  {t.running ? 'Stop' : 'Start'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">No activities yet. Add one above and hit start.</div>
      )}
    </>
  );
}
