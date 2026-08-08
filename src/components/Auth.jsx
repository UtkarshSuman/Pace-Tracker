import { useState } from 'react';
import { supabase } from '../supabaseClient.js';
import { ClockIcon } from './Icons.jsx';

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Enter both email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({ email: cleanEmail, password });
      setLoading(false);
      if (error) setError(error.message);
      else setInfo('Account created. Check your email to confirm, then log in.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      setLoading(false);
      if (error) setError(error.message);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand">
          <div className="brand-mark"><ClockIcon /></div>
          <div className="brand-name">Pace</div>
        </div>
        <div className="auth-sub">{mode === 'login' ? 'Log in to your tracker' : 'Create your account'}</div>

        {error && <div className="auth-error">{error}</div>}
        {info && <div className="auth-info">{info}</div>}

        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="username" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <div className="auth-toggle">
          {mode === 'login' ? (
            <>New here? <button onClick={() => { setMode('signup'); setError(''); setInfo(''); }}>Create an account</button></>
          ) : (
            <>Already have an account? <button onClick={() => { setMode('login'); setError(''); setInfo(''); }}>Log in</button></>
          )}
        </div>

        <div className="auth-note">
          Your data is stored in Supabase under your account and synced across every device you log into — phone, tablet, and laptop.
        </div>
      </div>
    </div>
  );
}
