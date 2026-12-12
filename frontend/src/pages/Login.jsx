import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');

  const { login } = useAuth(),
    navigate = useNavigate(),
    loc = useLocation();

  const submit = async e => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await login(form);
      toast.success('Welcome back!');
      navigate(loc.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <span className="eyebrow">GOOD TO HAVE YOU BACK</span>
        <h1>
          Pick up where<br/>
          <em>curiosity</em> left off.
        </h1>
        <p>Your next great exchange is waiting.</p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Log in</h2>
        <p>Continue sharing what you know.</p>

        {error && <div className="form-error">{error}</div>}

        <label>
          Email address
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
        </label>

        <button disabled={busy} className="button button-dark full">
          {busy ? 'Logging in…' : 'Log in'} <span>↗</span>
        </button>

        <div className="auth-switch">
          New to Skill-Swap? <Link to="/register">Create an account</Link>
        </div>
      </form>
    </section>
  );
}