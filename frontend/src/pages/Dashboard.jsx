import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import UserCard from '../components/UserCard';
import Loader from '../components/Loader';

export default function Dashboard() {
  const { user } = useAuth();

  const [matches, setMatches] = useState([]),
    [swaps, setSwaps] = useState([]),
    [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/users/matches'), api.get('/swaps')])
      .then(([m, s]) => {
        setMatches(m.data.users);
        setSwaps(s.data.swaps);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const pending = swaps.filter(s => s.status === 'pending'),
    active = swaps.filter(s => s.status === 'accepted');

  return (
    <main className="page-shell">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">YOUR SKILL-SWAP SPACE</span>
          <h1>
            Good to see you, <em>{user?.name.split(' ')[0]}.</em>
          </h1>
          <p>Every great exchange starts with a hello.</p>
        </div>

        <Link className="button button-dark" to="/profile">
          Edit my profile <span>↗</span>
        </Link>
      </div>

      <div className="stat-grid">
        <Link to="/requests" className="stat-card">
          <span>Waiting for you</span>
          <strong>{pending.filter(s => String(s.receiver?._id) === user?._id).length}</strong>
          <small>pending requests →</small>
        </Link>

        <Link to="/chat" className="stat-card">
          <span>Swaps in progress</span>
          <strong>{active.length}</strong>
          <small>active conversations →</small>
        </Link>

        <Link to="/profile" className="stat-card">
          <span>Your reputation</span>
          <strong>
            {user?.averageRating ? user.averageRating.toFixed(1) : '—'} <small>★</small>
          </strong>
          <small>{user?.totalReviews || 0} reviews →</small>
        </Link>
      </div>

      {(!user?.skillsOffered?.length || !user?.skillsWanted?.length) && (
        <div className="notice">
          <span>✳</span>
          <div>
            <strong>Make your first match</strong>
            <p>Add the skills you can share and the ones you’re curious about.</p>
          </div>
          <Link to="/profile">Complete profile →</Link>
        </div>
      )}

      <div className="section-heading compact">
        <div>
          <span className="eyebrow">A GOOD PLACE TO START</span>
          <h2>People you might <em>click with.</em></h2>
        </div>
        <Link to="/browse" className="text-link">Browse everyone →</Link>
      </div>

      {matches.length ? (
        <div className="user-grid">
          {matches.slice(0, 3).map(u => (
            <UserCard user={u} key={u._id} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div>↔</div>
          <h3>Your next match is one profile away</h3>
          <p>List both offered and wanted skills so we can find a good exchange.</p>
          <Link className="button button-dark" to="/profile">Add my skills</Link>
        </div>
      )}
    </main>
  );
}