import ThemeToggle from './ThemeToggle.jsx';

const menus = {
  talent: [
    ['jobs', 'Find Jobs', 'search'],
    ['applications', 'My Applications', 'file'],
    ['assessments', 'Assessments', 'award'],
    ['messages', 'Messages', 'chat'],
    ['profile', 'Profile & Skills', 'user'],
  ],
  employer: [
    ['jobs', 'Browse Jobs', 'search'],
    ['myjobs', 'My Job Posts', 'briefcase'],
    ['post', 'Post a Job', 'plus'],
    ['messages', 'Messages', 'chat'],
  ],
};

const icons = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.5-4.5" /></>,
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>,
  chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  award: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14.5L7 22l5-3 5 3-1.5-7.5" /></>,
};

function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

export default function Sidebar({ user, view, setView, onLogout, unread = 0 }) {
  return (
    <aside className="sidebar">
      <strong className="logo">Talent<span>Bridge</span></strong>
      <div className="menu">
        {menus[user.role].map(([key, label, icon]) => (
          <button key={key} className={view === key ? 'active' : ''} onClick={() => setView(key)}>
            <Icon name={icon} />
            {label}
            {key === 'messages' && unread > 0 && <span className="count">{unread}</span>}
          </button>
        ))}
      </div>
      <div className="who">
        <strong>{user.name}</strong>
        <span className="chip">{user.role}</span>
      </div>
      <ThemeToggle />
      <button className="logout" onClick={onLogout}>Log out</button>
    </aside>
  );
}
