import { useEffect, useState } from 'react';

export default function Jobs({ user, reloadKey, onApplied }) {
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('Loading jobs…');
  const [notes, setNotes] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/jobs', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((res) => {
        if (!res.ok) throw new Error('Bad response');
        return res.json();
      })
      .then((data) => {
        setJobs(data);
        setMessage(data.length ? '' : 'No jobs yet');
      })
      .catch(() => setMessage('Could not load jobs'));
  }, [reloadKey, user?.id]);

  async function apply(id) {
    const res = await fetch(`/api/jobs/${id}/apply`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    const data = await res.json();
    setNotes((old) => ({ ...old, [id]: data.message || data.error }));
        if (res.ok) onApplied?.();
  }

  return (
    <section>
      <h2>Opportunities</h2>
      {message && <p>{message}</p>}
      {jobs.map((job) => (
        <article key={job.id} className="job">
          <h3>{job.title}</h3>
          <p>{job.company} {job.location && `(${job.location})`}</p>
          <p>{job.description}</p>
          {job.match !== null && <strong className="match">{job.match}% match</strong>}
          <div className="chips">
            {job.skills.map((name) => <span key={name} className="chip">{name}</span>)}
          </div>
          {user?.role === 'talent' && (
            <p>
              <button onClick={() => apply(job.id)}>Apply</button> {notes[job.id]}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}
