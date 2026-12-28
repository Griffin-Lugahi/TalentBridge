const menus = {
  talent: [
    ['jobs', 'Find Jobs'],
    ['applications', 'My Applications'],
    ['messages', 'Messages'],
    ['profile', 'Profile & Skills'],
  ],
  employer: [
    ['jobs', 'Browse Jobs'],
    ['myjobs', 'My Job Posts'],
    ['post', 'Post a Job'],
    ['messages', 'Messages'],
  ],
};

export default function Sidebar({ user, view, setView, onLogout }) {
  return (
    <aside className="sidebar">
      <strong className="logo">Talent<span>Bridge</span></strong>
      <div className="menu">
        {menus[user.role].map(([key, label]) => (
          <button key={key} className={view === key ? 'active' : ''} onClick={() => setView(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="who">
        <strong>{user.name}</strong>
        <span className="chip">{user.role}</span>
      </div>
      <button className="logout" onClick={onLogout}>Log out</button>
    </aside>
  );
}
