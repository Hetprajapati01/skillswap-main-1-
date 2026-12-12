import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');

  const { register } = useAuth(),
    navigate = useNavigate();

  const set = (k, v) => setForm({ ...form, [k]: v });

  const submit = async e => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2)
      return setError('Name must be at least 2 characters');

    if (form.password.length < 8)
      return setError('Password must be at least 8 characters');

    setBusy(true);

    try {
      await register({ ...form, name: form.name.trim() });
      toast.success('Your profile is ready!');
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create account');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-aside">
        <span className="eyebrow">MAKE ROOM TO GROW</span>

        <h1>
          Bring a skill.
          <br />
          Leave with a
          <br />
          <em>new one.</em>
        </h1>

        <p>
          Join a community built on generosity, curiosity, and good exchanges.
        </p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">YOUR FIRST STEP</span>

        <h2>Create your account</h2>

        <p>It’s free. It’s friendly. It starts with you.</p>

        {error && <div className="form-error">{error}</div>}

        <label>
          Your name
          <input
            required
            minLength="2"
            maxLength="80"
            autoComplete="name"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="Alex Morgan"
          />
        </label>

        <label>
          Email address
          <input
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={e => set('email', e.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            minLength="8"
            autoComplete="new-password"
            value={form.password}
            onChange={e => set('password', e.target.value)}
            placeholder="At least 8 characters"
          />
        </label>

        <button disabled={busy} className="button button-dark full">
          {busy ? 'Creating account…' : 'Join Skill-Swap'} <span>↗</span>
        </button>

        <div className="auth-switch">
          Already a member? <Link to="/login">Log in</Link>
        </div>
      </form>
    </section>
  );
}