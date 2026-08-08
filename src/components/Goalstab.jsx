import { useState } from 'react';
import Ring from './Ring.jsx';
import { PlusIcon, CheckIcon, TrashIcon } from './Icons.jsx';

export const CATS = [
  { key: 'daily', label: 'Today', sub: 'Resets each day', hasDays: false },
  { key: 'weekly', label: 'This Week', sub: '7-day targets', hasDays: false },
  { key: 'monthly', label: 'This Month', sub: '30-day targets', hasDays: false },
  { key: 'custom', label: 'Custom Goals', sub: 'Your own timeframe', hasDays: true },
];

function rateOf(list) {
  if (!list.length) return 0;
  return Math.round((list.filter((g) => g.completed).length / list.length) * 100);
}

function GoalCard({ conf, goals, onAdd, onToggle, onDelete, onClearCategory, ringSize }) {
  const [title, setTitle] = useState('');
  const [days, setDays] = useState(7);
  const list = goals.filter((g) => g.category === conf.key);
  const rate = rateOf(list);

  function submit() {
    if (!title.trim()) return;
    onAdd(conf.key, title.trim(), conf.hasDays ? Number(days) || 7 : null);
    setTitle('');
  }

  const sorted = [...list].sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1));

  return (
    <div className="goal-card">
      <div className="goal-card-head">
        <div>
          <div className="goal-cat-label">{conf.label}</div>
          <div className="goal-cat-sub">{conf.sub}</div>
        </div>
      </div>
      <div className="ring-wrap"><Ring percent={rate} size={ringSize || 104} /></div>
      <div className="goal-add-row">
        <input type="text" placeholder="Add a target…" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        {conf.hasDays && <input type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} title="days" />}
        <button className="icon-btn" onClick={submit}><PlusIcon /></button>
      </div>
      <div className="goal-list">
        {sorted.length ? sorted.map((g) => (
          <div key={g.id} className={`goal-item ${g.completed ? 'done' : ''}`}>
            <button className={`tick ${g.completed ? 'checked' : ''}`} onClick={() => onToggle(g)}><CheckIcon /></button>
            <span className="gtitle">{g.title}</span>
            {g.days ? <span className="gmeta">{g.days}d</span> : null}
            <button className="del-x" onClick={() => onDelete(g.id)}><TrashIcon /></button>
          </div>
        )) : <div className="empty-hint">No targets yet — add one above.</div>}
      </div>
      {list.length > 0 && (
        <button className="clear-all" onClick={() => { if (confirm('Delete all targets in this category?')) onClearCategory(conf.key); }}>
          Delete all {conf.label.toLowerCase()} targets
        </button>
      )}
    </div>
  );
}

// `only`: pass a category key ('daily'|'weekly'|'monthly'|'custom') to render just
// that single category full-width (used in split view). Omit to render the full grid.
export default function GoalsTab({ goals, addGoal, toggleGoal, deleteGoal, clearCategory, only }) {
  if (only) {
    const conf = CATS.find((c) => c.key === only);
    return (
      <>
        <div className="section-head">
          <div className="section-title">{conf.label}</div>
          <div className="section-desc">{conf.sub}</div>
        </div>
        <div className="goals-grid goals-grid-solo">
          <GoalCard conf={conf} goals={goals} onAdd={addGoal} onToggle={toggleGoal} onDelete={deleteGoal} onClearCategory={clearCategory} ringSize={140} />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="section-head">
        <div className="section-title">Your Targets</div>
        <div className="section-desc">Daily, weekly, monthly, and custom-length goals — each with its own completion ring, synced across all your devices.</div>
      </div>
      <div className="goals-grid">
        {CATS.map((c) => (
          <GoalCard key={c.key} conf={c} goals={goals} onAdd={addGoal} onToggle={toggleGoal} onDelete={deleteGoal} onClearCategory={clearCategory} />
        ))}
      </div>
    </>
  );
}
