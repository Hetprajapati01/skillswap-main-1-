import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/UserCard';
import ReviewForm from '../components/ReviewForm';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

export default function Requests() {
  const { user } = useAuth();

  const [swaps, setSwaps] = useState([]),
    [tab, setTab] = useState('received'),
    [loading, setLoading] = useState(true),
    [review, setReview] = useState(null);

  const load = () =>
    api.get('/swaps')
      .then(r => setSwaps(r.data.swaps))
      .catch(e =>
        toast.error(e.response?.data?.message || 'Could not load requests')
      )
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    try {
      await api.put(`/swaps/${id}/status`, { action });
      toast.success(
        action === 'complete' ? 'Swap completed!' : `Request ${action}ed`
      );
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not update request');
    }
  };

  if (loading) return <Loader />;

  const entries = swaps.filter(s =>
    tab === 'sent'
      ? String(s.sender?._id) === user?._id
      : String(s.receiver?._id) === user?._id
  );

  return (
    <main className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">YOUR EXCHANGES</span>

        <h1>
          Every swap starts
          <br />
          with a <em>hello.</em>
        </h1>

        <p>
          Keep track of the skills you’re sharing and the ones on your wish list.
        </p>
      </div>

      <div className="tabs">
        <button
          className={tab === 'received' ? 'active' : ''}
          onClick={() => setTab('received')}
        >
          Received{' '}
          <span>
            {swaps.filter(s => String(s.receiver?._id) === user?._id).length}
          </span>
        </button>

        <button
          className={tab === 'sent' ? 'active' : ''}
          onClick={() => setTab('sent')}
        >
          Sent{' '}
          <span>
            {swaps.filter(s => String(s.sender?._id) === user?._id).length}
          </span>
        </button>
      </div>

      {entries.length ? (
        <div className="request-list">
          {entries.map(s => {
            const other =
              String(s.sender?._id) === user?._id ? s.receiver : s.sender;

            const incoming = String(s.receiver?._id) === user?._id;

            return (
              <article className="request-card" key={s._id}>
                <Avatar user={other} />

                <div className="request-info">
                  <div className="request-title">
                    <strong>
                      {incoming ? other?.name : `You → ${other?.name}`}
                    </strong>

                    <span className={`status status-${s.status}`}>
                      {s.status}
                    </span>
                  </div>

                  <p>
                    <b>{s.skillOffered}</b> <span>↔</span>{' '}
                    <b>{s.skillRequested}</b>
                  </p>

                  {s.message && <blockquote>“{s.message}”</blockquote>}

                  <small>
                    {new Date(s.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </small>
                </div>

                <div className="request-actions">
                  {s.status === 'pending' && incoming && (
                    <>
                      <button
                        className="button button-dark button-small"
                        onClick={() => act(s._id, 'accept')}
                      >
                        Accept
                      </button>

                      <button
                        className="button button-outline button-small"
                        onClick={() => act(s._id, 'reject')}
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {s.status === 'accepted' && (
                    <>
                      <Link
                        className="button button-dark button-small"
                        to={`/chat?swap=${s._id}`}
                      >
                        Open chat ↗
                      </Link>

                      <button
                        className="button button-outline button-small"
                        onClick={() => act(s._id, 'complete')}
                      >
                        Mark complete
                      </button>
                    </>
                  )}

                  {s.status === 'completed' && (
                    <button
                      className="button button-outline button-small"
                      onClick={() => setReview(s._id)}
                    >
                      Leave review ★
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <div>↔</div>

          <h3>No {tab} requests yet</h3>

          <p>Your next meaningful exchange is out there waiting.</p>

          <Link to="/browse" className="button button-dark">
            Explore members
          </Link>
        </div>
      )}

      {review && (
        <div
          className="modal-backdrop"
          onMouseDown={e => e.target === e.currentTarget && setReview(null)}
        >
          <div className="modal-card">
            <button className="modal-close" onClick={() => setReview(null)}>
              ×
            </button>

            <span className="eyebrow">CELEBRATE THE EXCHANGE</span>

            <h2>How did it go?</h2>

            <ReviewForm
              swapRequest={review}
              onDone={() => {
                setReview(null);
                load();
              }}
            />
          </div>
        </div>
      )}
    </main>
  );
}