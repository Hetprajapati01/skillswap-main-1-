import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <Link className="brand" to="/">
        <span className="brand-mark">↗</span> skill
        <span>swap</span>
      </Link>

      <span>
        Good things grow when we share. © {new Date().getFullYear()} Skill-Swap
      </span>

      <Link to="/browse">Find your next skill ↗</Link>
    </footer>
  );
}