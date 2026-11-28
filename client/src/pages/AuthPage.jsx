import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try { await fn(); navigate('/app'); }
    catch (e) { setError(e.message); setBusy(false); }
  };
  const submit = (e) => {
    e.preventDefault();
    run(() => (isLogin ? login(form.email, form.password) : register(form.name, form.email, form.password)));
  };

  return (
    <div className="auth">
      <aside className="auth-side">
        <Link to="/" className="logo" style={{ color: '#fff' }}><span className="logo-mark"><Send size={18} /></span>SocialPilot</Link>
        <div>
          <h2>Your whole content week, one calm dashboard.</h2>
          <p>Schedule once. SocialPilot publishes on time and shows you what worked.</p>
        </div>
        <ul>
          <li><Check size={18} />Content calendar for every platform</li>
          <li><Check size={18} />AI captions in your tone</li>
          <li><Check size={18} />Clear engagement analytics</li>
        </ul>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p className="sub">{isLogin ? 'Sign in to open your dashboard.' : 'Start scheduling in a few minutes.'}</p>

          {error && <div className="form-error" role="alert">{error}</div>}
          <form onSubmit={submit}>
            {!isLogin && (
              <div className="field"><label htmlFor="n">Full name</label><input id="n" className="input" required value={form.name} onChange={set('name')} autoComplete="name" /></div>
            )}
            <div className="field"><label htmlFor="e">Email</label><input id="e" type="email" className="input" required value={form.email} onChange={set('email')} autoComplete="email" /></div>
            <div className="field"><label htmlFor="p">Password</label><input id="p" type="password" className="input" required minLength={6} value={form.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} /></div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}</button>
          </form>

          {isLogin && (
            <button className="btn btn-ghost demo" disabled={busy} onClick={() => run(() => login('demo@socialpilot.app', 'Demo@1234'))}>
              Use the demo account
            </button>
          )}
          <p className="alt">
            {isLogin ? <>New to SocialPilot? <Link to="/register">Create an account</Link></> : <>Already have an account? <Link to="/login">Sign in</Link></>}
          </p>
        </div>
      </main>
    </div>
  );
}
