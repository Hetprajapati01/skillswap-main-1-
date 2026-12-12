export default function SkillBadge({ children, tone = 'green' }) {
  return (
    <span className={`skill-badge ${tone === 'lime' ? 'skill-badge-lime' : ''}`}>
      {children}
    </span>
  );
}