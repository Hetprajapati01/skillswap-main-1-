import { Link } from 'react-router-dom';
import SkillBadge from './SkillBadge';

export function Avatar({ user, size = '' }) {
  return user?.avatar ? (
    <img className={`avatar ${size}`} src={user.avatar} alt="" />
  ) : (
    <div className={`avatar avatar-initials ${size}`}>
      {(user?.name || '?')
        .split(/\s+/)
        .map((s) => s[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
    </div>
  );
}

export default function UserCard({ user }) {
  return (
    <article className="user-card">
      <div className="user-card-top">
        <Avatar user={user} />

        <span className="rating">
          ★ {user.averageRating?.toFixed(1) || 'New'}{' '}
          <small>({user.totalReviews || 0})</small>
        </span>
      </div>

      <h3>{user.name}</h3>

      <p className="location">⌖ {user.location || 'Anywhere'}</p>

      <p className="user-bio">
        {user.bio || 'Ready to share knowledge and learn something new.'}
      </p>

      <div className="card-skills">
        <span className="micro-label">CAN TEACH</span>
        <div>
          {(user.skillsOffered || []).slice(0, 3).map((s) => (
            <SkillBadge key={s._id || s.name}>{s.name}</SkillBadge>
          ))}
        </div>
      </div>

      <div className="card-skills">
        <span className="micro-label">WANTS TO LEARN</span>
        <div>
          {(user.skillsWanted || []).slice(0, 3).map((s) => (
            <SkillBadge key={s._id || s.name} tone="lime">
              {s.name}
            </SkillBadge>
          ))}
        </div>
      </div>

      <Link className="card-link" to={`/users/${user._id}`}>
        View profile <span>↗</span>
      </Link>
    </article>
  );
}