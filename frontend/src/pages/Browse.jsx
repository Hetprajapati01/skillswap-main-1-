import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import UserCard from '../components/UserCard';
import Loader from '../components/Loader';

export default function Browse() {
  const [params, setParams] = useSearchParams(),
    [q, setQ] = useState(params.get('q') || ''),
    [skill, setSkill] = useState(params.get('skill') || ''),
    [data, setData] = useState({
      users: [],
      pagination: { page: 1, pages: 1, total: 0 }
    }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState('');

  const page = Number(params.get('page') || 1);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');

    api.get('/users', {
      params: {
        q: params.get('q') || '',
        skill: params.get('skill') || '',
        page,
        limit: 9
      }
    })
      .then(r => alive && setData(r.data))
      .catch(e => alive && setError(e.response?.data?.message || 'Could not load members'))
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, [params.toString()]);

  const search = e => {
    e.preventDefault();
    setParams({ ...(q && { q }), ...(skill && { skill }) });
  };

  return (
    <main className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">THE COMMUNITY</span>
        <h1>Find your next <em>teacher.</em></h1>
        <p>Meet people ready to share what they know and learn from you.</p>
      </div>

      <form className="browse-filters" onSubmit={search}>
        <label className="search-input">
          ⌕
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search people"
            aria-label="Search people"
          />
        </label>

        <label className="search-input">
          ✳
          <input
            value={skill}
            onChange={e => setSkill(e.target.value)}
            placeholder="Skill: e.g. guitar"
            aria-label="Filter by skill"
          />
        </label>

        <button className="button button-dark">
          Search <span>↗</span>
        </button>
      </form>

      {loading ? (
        <Loader label="Finding your people…" />
      ) : error ? (
        <div className="empty-state">{error}</div>
      ) : data.users.length ? (
        <>
          <p className="result-count">{data.pagination.total} community members</p>

          <div className="user-grid">
            {data.users.map(u => (
              <UserCard user={u} key={u._id} />
            ))}
          </div>

          {data.pagination.pages > 1 && (
            <div className="pagination">
              <button
                disabled={page <= 1}
                onClick={() => setParams({ ...Object.fromEntries(params), page: String(page - 1) })}
              >
                ← Previous
              </button>

              <span>Page {page} of {data.pagination.pages}</span>

              <button
                disabled={page >= data.pagination.pages}
                onClick={() => setParams({ ...Object.fromEntries(params), page: String(page + 1) })}
              >
                Next →
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <div>✳</div>
          <h3>No matches just yet</h3>
          <p>Try another search. Your people are out there.</p>
        </div>
      )}
    </main>
  );
}