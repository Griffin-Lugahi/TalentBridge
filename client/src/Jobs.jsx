import { useEffect, useState } from 'react';

export default function Jobs({ user, reloadKey, onApplied }) {
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('Loading jobs…');
  const [notes, setNotes] = useState({});
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');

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

  const shown = jobs
    .filter((job) =>
      `${job.title} ${job.company} ${job.location ?? ''} ${job.skills.join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase())
    )
    // The server already returns newest first, so only "best match" needs sorting
    .sort((a, b) => (sort === 'match' ? (b.match ?? -1) - (a.match ?? -1) : 0));

  return (
    <section>
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search by title, skill or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {user?.role === 'talent' && (
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort jobs">
            <option value="newest">Newest first</option>
            <option value="match">Best match first</option>
          </select>
        )}
      </div>
      {message && <p>{message}</p>}
      {!message && shown.length === 0 && <p>No jobs match your search</p>}
      {shown.map((job) => (
        <article key={job.id} className="job">
          <div className="job-head">
            <div className="job-main">
              <span className="avatar">{job.company.charAt(0).toUpperCase()}</span>
              <div>
                <h3>{job.title}</h3>
                <p>{job.company} {job.location && `· ${job.location}`}</p>
              </div>
            </div>
            {job.match !== null && (
              <div className="badge">{job.match}%<small>Match</small></div>
            )}
          </div>
          <p>{job.description}</p>
          <div className="chips">
            {job.skills.map((name) => <span key={name} className="chip">{name}</span>)}
          </div>
          {user?.role === 'talent' && (
            <p className="apply-row">
              <button onClick={() => apply(job.id)}>Apply</button>
              {notes[job.id] && <span className="note">{notes[job.id]}</span>}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}
