import { useEffect, useState } from 'react';

export default function Jobs({ user, reloadKey }) {
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('Loading jobs…');
  const [notes, setNotes] = useState({});

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => {
        if (!res.ok) throw new Error('Bad response');
        return res.json();
      })
      .then((data) => {
        setJobs(data);
        setMessage(data.length ? '' : 'No jobs yet');
      })
      .catch(() => setMessage('Could not load jobs'));
  }, [reloadKey]);

  async function apply(id) {
    const res = await fetch(`/api/jobs/${id}/apply`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    const data = await res.json();
    setNotes((old) => ({ ...old, [id]: data.message || data.error }));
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
