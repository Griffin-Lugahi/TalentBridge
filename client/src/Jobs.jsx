import { useEffect, useState } from 'react';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('Loading jobs…');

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
  }, []);

  return (
    <section>
      <h2>Opportunities</h2>
      {message && <p>{message}</p>}
      {jobs.map((job) => (
        <article key={job.id} className="job">
          <h3>{job.title}</h3>
          <p>{job.company} {job.location && `(${job.location})`}</p>
          <p>{job.description}</p>
        </article>
      ))}
    </section>
  );
}
