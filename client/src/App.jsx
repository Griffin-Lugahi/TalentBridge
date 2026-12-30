import { useCallback, useEffect, useState } from 'react';
import Landing from './Landing.jsx';
import Sidebar from './Sidebar.jsx';
import Jobs from './Jobs.jsx';
import PostJob from './PostJob.jsx';
import EmployerJobs from './EmployerJobs.jsx';
import MySkills from './MySkills.jsx';
import MyProfile from './MyProfile.jsx';
import MyApplications from './MyApplications.jsx';
import Messages from './Messages.jsx';
import Assessments from './Assessments.jsx';

const titles = {
  jobs: 'Opportunities',
  applications: 'My Applications',
  assessments: 'Skill Assessments',
  profile: 'Profile & Skills',
  myjobs: 'My Job Posts',
  post: 'Post a Job',
  messages: 'Messages',
};

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [view, setView] = useState('jobs');
  const [reloadKey, setReloadKey] = useState(0);
  const [unread, setUnread] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  // Stay in step when another tab logs in or out
  useEffect(() => {
    const sync = (e) => {
      if (e.key === 'user' || e.key === null) {
        setUser(JSON.parse(localStorage.getItem('user')));
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const refreshUnread = useCallback(() => {
    fetch('/api/messages/unread', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((res) => res.json())
      .then((data) => setUnread(data.total ?? 0))
      .catch(() => {});
  }, []);

  // Check for unread messages while logged in
  useEffect(() => {
    if (!user) {
      setUnread(0);
      return undefined;
    }
    refreshUnread();
    const timer = setInterval(refreshUnread, 10000);
    return () => clearInterval(timer);
  }, [user, refreshUnread]);

  function logOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('jobs');
  }

  if (!user) return <Landing setUser={setUser} />;

  return (
    <div className="dashboard">
      <Sidebar user={user} view={view} setView={setView} onLogout={logOut} unread={unread} />
      <div className="content" data-view={view}>
        <h2>{titles[view]}</h2>
        {view === 'jobs' && <Jobs user={user} reloadKey={reloadKey} onApplied={reload} />}
        {view === 'applications' && <MyApplications reloadKey={reloadKey} />}
        {view === 'assessments' && <Assessments />}
        {view === 'profile' && (
          <>
            <MyProfile />
            <MySkills onSaved={reload} />
          </>
        )}
        {view === 'myjobs' && <EmployerJobs reloadKey={reloadKey} />}
        {view === 'post' && <PostJob onPosted={reload} />}
        {view === 'messages' && <Messages user={user} onRead={refreshUnread} />}
      </div>
    </div>
  );
}
