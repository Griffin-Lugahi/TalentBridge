import Auth from './Auth.jsx';
import Jobs from './Jobs.jsx';
import Stats from './Stats.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const features = [
  ['Find the right fit', 'Discover opportunities that match your skills and goals.'],
  ['Hire top talent', 'Post roles and reach skilled professionals.'],
  ['Grow your career', 'Build your visibility and take the next step.'],
];

export default function Landing({ setUser }) {
  return (
    <>
      <nav>
        <strong className="logo">Talent<span>Bridge</span></strong>
        <a href="#jobs">Find jobs</a>
        <a href="#account">Account</a>
        <ThemeToggle />
      </nav>

      <main>
        <section>
          <p className="pill">Connecting talent with opportunity</p>
          <h1>Where skilled talent meets the right <span>opportunity.</span></h1>
          <p className="intro">
            TalentBridge helps professionals discover the right opportunities
            and helps companies find skilled people.
          </p>
          <Stats />
          <div id="account"><Auth user={null} setUser={setUser} /></div>
        </section>
        <div id="jobs" className="panel"><Jobs user={null} reloadKey={0} /></div>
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
