import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/UserCard';
import SkillBadge from '../components/SkillBadge';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

export default function UserDetail() {
  const { id } = useParams(),
    { user } = useAuth();

  const [person, setPerson] = useState(null),
    [reviews, setReviews] = useState([]),
    [loading, setLoading] = useState(true),
    [open, setOpen] = useState(false),
    [form, setForm] = useState({
      skillOffered: '',
      skillRequested: '',
      message: '',
    }),
    [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/users/${id}`),
      api.get(`/reviews/user/${id}`),
    ])
      .then(([u, r]) => {
        setPerson(u.data.user);
        setReviews(r.data.reviews);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const send = async e => {
    e.preventDefault();
    setBusy(true);

    try {
      await api.post('/swaps', { receiver: id, ...form });
      toast.success('Swap request sent');
      setOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send request');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;

  if (!person)
    return (
      <main className="page-shell">
        <div className="empty-state">
          <h2>Member not found</h2>
          <Link to="/browse">Back to the community</Link>
        </div>
      </main>
    );

  return (
    <main className="page-shell detail-layout">
      <section className="detail-main">
        <Link className="back-link" to="/browse">
          ← Back to community
        </Link>

        <div className="detail-hero">
          <Avatar user={person} size="avatar-large" />

          <div>
            <span className="eyebrow">COMMUNITY MEMBER</span>

            <h1>{person.name}</h1>

            <p className="location">
              ⌖ {person.location || 'Anywhere'} · Joined{' '}
              {new Date(person.createdAt).toLocaleDateString(undefined, {
                month: 'long',
                year: 'numeric',
              })}
            </p>

            <div className="detail-rating">
              ★ {person.averageRating?.toFixed(1) || 'New'}{' '}
              <span>({person.totalReviews || 0} reviews)</span>
            </div>
          </div>
        </div>

        <div className="detail-bio">
          {person.bio || 'This member is ready to share and learn.'}
        </div>

        <div className="detail-skills">
          <section>
            <span className="eyebrow">READY TO TEACH</span>

            <div className="skill-detail-list">
              {person.skillsOffered?.length ? (
                person.skillsOffered.map(s => (
                  <article key={s._id || s.name}>
                    <div>
                      <SkillBadge>{s.name}</SkillBadge>
                      <small>{s.level}</small>
                    </div>

                    {s.description && <p>{s.description}</p>}
                  </article>
                ))
              ) : (
                <p>No skills listed yet.</p>
              )}
            </div>
          </section>

          <section>
            <span className="eyebrow">HOPING TO LEARN</span>

            <div className="tag-list">
              {person.skillsWanted?.map(s => (
                <SkillBadge tone="lime" key={s._id || s.name}>
                  {s.name}
                </SkillBadge>
              ))}
            </div>
          </section>
        </div>

        <section className="reviews-section">
          <div className="section-heading compact">
            <div>
              <span className="eyebrow">KIND WORDS</span>
              <h2>
                Reviews <em>({reviews.length})</em>
              </h2>
            </div>
          </div>

          {reviews.length ? (
            reviews.map(r => (
              <article className="review-card" key={r._id}>
                <Avatar user={r.reviewer} />

                <div>
                  <strong>{r.reviewer?.name || 'Community member'}</strong>

                  <span className="review-stars">
                    {'★'.repeat(r.rating)}
                    {'☆'.repeat(5 - r.rating)}
                  </span>

                  <p>{r.comment || 'A lovely skill exchange.'}</p>
                </div>
              </article>
            ))
          ) : (
            <p className="muted-copy">
              No reviews yet. Every great swap starts somewhere.
            </p>
          )}
        </section>
      </section>

      <aside className="request-panel">
        <span className="eyebrow">MAKE THE FIRST MOVE</span>

        <h2>
          Start a skill
          <br />
          <em>exchange.</em>
        </h2>

        <p>Send a friendly note and suggest what you’d like to swap.</p>

        {user ? (
          <button
            className="button button-dark full"
            onClick={() => setOpen(true)}
          >
            Request a swap <span>↗</span>
          </button>
        ) : (
          <Link className="button button-dark full" to="/login">
            Log in to request <span>↗</span>
          </Link>
        )}
      </aside>

      {open && (
        <div
          className="modal-backdrop"
          onMouseDown={e => e.target === e.currentTarget && setOpen(false)}
        >
          <form className="modal-card" onSubmit={send}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setOpen(false)}
            >
              ×
            </button>

            <span className="eyebrow">A GOOD EXCHANGE STARTS HERE</span>

            <h2>Request a swap</h2>

            <label>
              What can you teach?
              <select
                required
                value={form.skillOffered}
                onChange={e =>
                  setForm({ ...form, skillOffered: e.target.value })
                }
              >
                <option value="">Choose one of your skills</option>

                {(user?.skillsOffered || []).map(s => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              What would you like to learn?
              <select
                required
                value={form.skillRequested}
                onChange={e =>
                  setForm({ ...form, skillRequested: e.target.value })
                }
              >
                <option value="">Choose a skill</option>

                {person.skillsOffered?.map(s => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              A note for {person.name.split(' ')[0]}
              <textarea
                maxLength="1000"
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                placeholder="Say hello and tell them what you have in mind."
              />
            </label>

            <button className="button button-dark full" disabled={busy}>
              {busy ? 'Sending…' : 'Send swap request ↗'}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}