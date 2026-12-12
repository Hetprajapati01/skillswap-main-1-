import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/UserCard';
import SkillBadge from '../components/SkillBadge';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const blank = {
  name: '',
  bio: '',
  location: '',
  skillsOffered: [],
  skillsWanted: [],
};

export default function Profile() {
  const { user, refresh } = useAuth();

  const [form, setForm] = useState(blank),
    [offered, setOffered] = useState(''),
    [wanted, setWanted] = useState(''),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/auth/me')
      .then(r => setForm({ ...blank, ...r.data.user }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const add = (field, value, clear) => {
    const name = value.trim();
    if (!name) return;

    if (form[field].some(s => s.name.toLowerCase() === name.toLowerCase()))
      return toast.error('That skill is already listed');

    setForm({
      ...form,
      [field]: [
        ...form[field],
        {
          name,
          level: 'Beginner',
          ...(field === 'skillsOffered' ? { description: '' } : {}),
        },
      ],
    });

    clear('');
  };

  const remove = (field, index) =>
    setForm({
      ...form,
      [field]: form[field].filter((_, i) => i !== index),
    });

  const submit = async e => {
    e.preventDefault();
    setBusy(true);

    try {
      await api.put('/users/profile', form);
      await refresh();
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save profile');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <main className="page-shell profile-layout">
      <div className="profile-intro">
        <span className="eyebrow">YOUR PROFILE</span>

        <h1>
          Show the world
          <br />
          what you <em>bring.</em>
        </h1>

        <p>
          A little about you helps the right people find their way to you.
        </p>

        <div className="profile-preview">
          <Avatar user={form} size="avatar-large" />

          <div>
            <strong>{form.name || 'Your name'}</strong>
            <span>
              ★ {user?.averageRating?.toFixed(1) || 'New'} ·{' '}
              {user?.totalReviews || 0} reviews
            </span>
          </div>
        </div>
      </div>

      <form className="profile-form" onSubmit={submit}>
        <section className="form-section">
          <div className="form-section-head">
            <span>01</span>

            <div>
              <h2>The basics</h2>
              <p>Help people know who they’re learning with.</p>
            </div>
          </div>

          <div className="form-two">
            <label>
              Name
              <input
                required
                minLength="2"
                maxLength="80"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </label>

            <label>
              Location
              <input
                maxLength="100"
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
                placeholder="City, country"
              />
            </label>
          </div>

          <label>
            About you
            <textarea
              maxLength="1000"
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              placeholder="What are you passionate about?"
            />
          </label>

        </section>

        <section className="form-section">
          <div className="form-section-head">
            <span>02</span>

            <div>
              <h2>Skills you can teach</h2>
              <p>What could you help someone get better at?</p>
            </div>
          </div>

          <div className="skill-add">
            <input
              value={offered}
              onChange={e => setOffered(e.target.value)}
              onKeyDown={e =>
                e.key === 'Enter' &&
                (e.preventDefault(), add('skillsOffered', offered, setOffered))
              }
              placeholder="e.g. Guitar"
            />

            <button
              type="button"
              className="button button-outline"
              onClick={() => add('skillsOffered', offered, setOffered)}
            >
              Add skill +
            </button>
          </div>

          <div className="tag-list">
            {form.skillsOffered.map((s, i) => (
              <span className="removable-tag" key={`${s.name}${i}`}>
                <SkillBadge>{s.name}</SkillBadge>

                <button
                  type="button"
                  onClick={() => remove('skillsOffered', i)}
                  aria-label={`Remove ${s.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-head">
            <span>03</span>

            <div>
              <h2>Skills you want to learn</h2>
              <p>What are you curious about right now?</p>
            </div>
          </div>

          <div className="skill-add">
            <input
              value={wanted}
              onChange={e => setWanted(e.target.value)}
              onKeyDown={e =>
                e.key === 'Enter' &&
                (e.preventDefault(), add('skillsWanted', wanted, setWanted))
              }
              placeholder="e.g. Python"
            />

            <button
              type="button"
              className="button button-outline"
              onClick={() => add('skillsWanted', wanted, setWanted)}
            >
              Add skill +
            </button>
          </div>

          <div className="tag-list">
            {form.skillsWanted.map((s, i) => (
              <span className="removable-tag" key={`${s.name}${i}`}>
                <SkillBadge tone="lime">{s.name}</SkillBadge>

                <button
                  type="button"
                  onClick={() => remove('skillsWanted', i)}
                  aria-label={`Remove ${s.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </section>

        <div className="save-row">
          <span>Your email stays private.</span>

          <button className="button button-dark" disabled={busy}>
            {busy ? 'Saving…' : 'Save my profile'} <span>↗</span>
          </button>
        </div>
      </form>
    </main>
  );
}