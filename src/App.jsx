import { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabaseClient.js';
import Auth from './components/Auth.jsx';
import GoalsTab, { CATS } from './components/Goalstab.jsx';
import TimerTab from './components/Timertab.jsx';
import CountersTab from './components/Counterstab.jsx';
import DayTrackerTab from './components/Daytrackertab.jsx';
import { ClockIcon } from './components/Icons.jsx';
import { initials } from './lib/format.js';

const GROUPED_TABS = [
  { key: 'goals', label: 'Goals' },
  { key: 'timer', label: 'Timer' },
  { key: 'counters', label: 'Counters' },
  { key: 'daytracker', label: 'Day Tracker' },
];

const SPLIT_TABS = [
  ...CATS.map((c) => ({ key: c.key, label: c.label })),
  { key: 'timer', label: 'Timer' },
  { key: 'counters', label: 'Counters' },
  { key: 'daytracker', label: 'Day Tracker' },
];

export default function App() {
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [splitView, setSplitView] = useState(false);
  const [tab, setTab] = useState('goals');
  const [goals, setGoals] = useState([]);
  const [timers, setTimers] = useState([]);
  const [counters, setCounters] = useState([]);
  const [trackers, setTrackers] = useState([]);
  const [saved, setSaved] = useState(false);

  const flashSaved = useCallback(() => {
    setSaved(true);
    setTimeout(() => setSaved(false), 900);
  }, []);

  // --- Auth session ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingSession(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  // --- Initial fetch + realtime subscriptions ---
  useEffect(() => {
    if (!userId) {
      setGoals([]); setTimers([]); setCounters([]); setTrackers([]);
      return;
    }

    async function fetchAll() {
      const [g, t, c, d] = await Promise.all([
        supabase.from('goals').select('*').order('created_at', { ascending: true }),
        supabase.from('timers').select('*').order('created_at', { ascending: true }),
        supabase.from('counters').select('*').order('created_at', { ascending: true }),
        supabase.from('day_trackers').select('*').order('created_at', { ascending: true }),
      ]);
      if (!g.error) setGoals(g.data || []);
      if (!t.error) setTimers(t.data || []);
      if (!c.error) setCounters(c.data || []);
      if (!d.error) setTrackers(d.data || []);
    }
    fetchAll();

    const channel = supabase
      .channel('pace-sync-' + userId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'goals', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'timers', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'counters', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'day_trackers', filter: `user_id=eq.${userId}` }, fetchAll)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [userId]);

  // --- Goal handlers ---
  async function addGoal(category, title, days) {
    const { error } = await supabase.from('goals').insert({ user_id: userId, category, title, days });
    if (!error) flashSaved();
  }
  async function toggleGoal(goal) {
    const { error } = await supabase.from('goals').update({ completed: !goal.completed }).eq('id', goal.id);
    if (!error) flashSaved();
  }
  async function deleteGoal(id) {
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (!error) flashSaved();
  }
  async function clearCategory(category) {
    const { error } = await supabase.from('goals').delete().eq('category', category).eq('user_id', userId);
    if (!error) flashSaved();
  }

  // --- Timer handlers ---
  async function addTimer(name) {
    const { error } = await supabase.from('timers').insert({ user_id: userId, name, total_seconds: 0, running: false });
    if (!error) flashSaved();
  }
  async function toggleTimer(t) {
    let update;
    if (t.running) {
      const elapsed = (Date.now() - new Date(t.start_ts).getTime()) / 1000;
      update = { running: false, start_ts: null, total_seconds: Number(t.total_seconds) + elapsed };
    } else {
      update = { running: true, start_ts: new Date().toISOString() };
    }
    const { error } = await supabase.from('timers').update(update).eq('id', t.id);
    if (!error) flashSaved();
  }
  async function deleteTimer(id) {
    const { error } = await supabase.from('timers').delete().eq('id', id);
    if (!error) flashSaved();
  }

  // --- Counter handlers ---
  async function addCounter(name, target) {
    const ticks = Array(target).fill(false);
    const { error } = await supabase.from('counters').insert({ user_id: userId, name, target, ticks });
    if (!error) flashSaved();
  }
  async function toggleTick(counter, idx) {
    const ticks = [...(counter.ticks || [])];
    ticks[idx] = !ticks[idx];
    const { error } = await supabase.from('counters').update({ ticks }).eq('id', counter.id);
    if (!error) flashSaved();
  }
  async function deleteCounter(id) {
    const { error } = await supabase.from('counters').delete().eq('id', id);
    if (!error) flashSaved();
  }

  // --- Day tracker handlers ---
  async function addTracker(title, startDate) {
    const { error } = await supabase.from('day_trackers').insert({ user_id: userId, title, start_date: startDate });
    if (!error) flashSaved();
  }
  async function deleteTracker(id) {
    const { error } = await supabase.from('day_trackers').delete().eq('id', id);
    if (!error) flashSaved();
  }

  function toggleSplitView() {
    setSplitView((v) => {
      const next = !v;
      setTab(next ? 'daily' : 'goals');
      return next;
    });
  }

  if (loadingSession) return null;
  if (!session) return <Auth />;

  const tabsToShow = splitView ? SPLIT_TABS : GROUPED_TABS;
  const isGoalCategoryTab = CATS.some((c) => c.key === tab);

  return (
    <div id="app">
      <header className="top">
        <div className="wrap top-inner">
          <div className="brand">
            <div className="brand-mark"><ClockIcon /></div>
            <div className="brand-name">Pace</div>
          </div>
          <div className="user-chip">
            <div className="user-avatar">{initials(session.user.email)}</div>
            <span>{session.user.email}</span>
            <button className="btn-ghost" onClick={() => supabase.auth.signOut()}>Log out</button>
          </div>
        </div>
        <div className="wrap">
          <div className="tabs-row">
            <div className="tabs">
              {tabsToShow.map((t) => (
                <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
                  {t.label}
                </button>
              ))}
            </div>
            <button className="btn-ghost split-toggle" onClick={toggleSplitView}>
              {splitView ? 'Combine goals' : 'Split goals into sections'}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {tab === 'goals' && <GoalsTab goals={goals} addGoal={addGoal} toggleGoal={toggleGoal} deleteGoal={deleteGoal} clearCategory={clearCategory} />}
        {isGoalCategoryTab && <GoalsTab goals={goals} addGoal={addGoal} toggleGoal={toggleGoal} deleteGoal={deleteGoal} clearCategory={clearCategory} only={tab} />}
        {tab === 'timer' && <TimerTab timers={timers} addTimer={addTimer} toggleTimer={toggleTimer} deleteTimer={deleteTimer} />}
        {tab === 'counters' && <CountersTab counters={counters} addCounter={addCounter} toggleTick={toggleTick} deleteCounter={deleteCounter} />}
        {tab === 'daytracker' && <DayTrackerTab trackers={trackers} addTracker={addTracker} deleteTracker={deleteTracker} />}
      </main>
      <div className={`saved-indicator ${saved ? 'show' : ''}`}>Synced</div>
    </div>
  );
}
