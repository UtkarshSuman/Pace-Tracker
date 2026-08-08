import { useState } from 'react';
import { TrashIcon } from './Icons.jsx';

export default function CountersTab({ counters, addCounter, toggleTick, deleteCounter }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState(5);

  function submit() {
    if (!name.trim()) return;
    addCounter(name.trim(), Math.max(1, Number(target) || 1));
    setName('');
  }

  return (
    <>
      <div className="section-head">
        <div className="section-title">Work Counters</div>
        <div className="section-desc">Set a count (e.g. "5 LeetCode questions"), then tick each one off as you finish — kept in sync everywhere you're logged in.</div>
      </div>
      <div className="counter-add">
        <input type="text" placeholder="e.g. LeetCode questions" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <input type="number" min="1" value={target} onChange={(e) => setTarget(e.target.value)} title="target count" />
        <button className="btn-primary" style={{ width: 'auto' }} onClick={submit}>Add counter</button>
      </div>

      {counters.length ? (
        <div className="counter-grid">
          {counters.map((c) => {
            const ticks = c.ticks || [];
            const done = ticks.filter(Boolean).length;
            const pct = c.target ? Math.round((done / c.target) * 100) : 0;
            return (
              <div key={c.id} className="counter-card">
                <button className="del-x" style={{ position: 'absolute', top: 16, right: 14 }} onClick={() => deleteCounter(c.id)}><TrashIcon /></button>
                <div className="counter-head">
                  <div>
                    <div className="counter-title">{c.name}</div>
                    <div className="counter-count"><b>{done}</b> / {c.target} completed</div>
                  </div>
                </div>
                <div className="counter-bar"><div className="counter-bar-fill" style={{ width: `${pct}%` }}></div></div>
                <div className="tick-grid">
                  {ticks.map((v, i) => (
                    <button key={i} className={`tick-box ${v ? 'checked' : ''}`} onClick={() => toggleTick(c, i)}>
                      {v ? '✓' : i + 1}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">No counters yet. Add a task with a target count above.</div>
      )}
    </>
  );
}
