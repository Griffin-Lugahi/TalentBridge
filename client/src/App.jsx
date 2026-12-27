import { useState } from 'react';
import Auth from './Auth.jsx';
import Jobs from './Jobs.jsx';
import PostJob from './PostJob.jsx';
import EmployerJobs from './EmployerJobs.jsx';
import MySkills from './MySkills.jsx';
import MyApplications from './MyApplications.jsx';
import MyProfile from './MyProfile.jsx';

const features = [
  ['Find the right fit', 'Discover opportunities that match your skills and goals.'],
  ['Hire top talent', 'Post roles and reach skilled professionals.'],
  ['Grow your career', 'Build your visibility and take the next step.'],
];

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((k) => k + 1);

  return (
    <>
      <nav>
        <strong className="logo">Talent<span>Bridge</span></strong>
        <a href="#jobs">Find jobs</a>
        <a href="#account">Account</a>
      </nav>

      <main>
        <section>
          <p className="pill">Connecting talent with opportunity</p>
          <h1>Where skilled talent meets the right <span>opportunity.</span></h1>
          <p className="intro">
            TalentBridge helps professionals discover the right opportunities
            and helps companies find skilled people.
          </p>
          <div id="account">
            <Auth user={user} setUser={setUser} />
            {user?.role === 'employer' && (
              <>
                <EmployerJobs reloadKey={reloadKey} />
                <PostJob onPosted={reload} />
              </>
            )}
            {user?.role === 'talent' && (
              <>
                <MyProfile />
                <MySkills onSaved={reload} />
                <MyApplications reloadKey={reloadKey} />
              </>
            )}
          </div>
        </section>

        <div id="jobs" className="panel">
          <Jobs user={user} reloadKey={reloadKey} onApplied={reload} />
        </div>
      </main>

      <section className="features">
        {features.map(([title, text]) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>
    </>
  );
}
