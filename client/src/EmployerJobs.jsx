import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function EmployerJobs({ reloadKey }) {
  const [jobs, setJobs] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [applicants, setApplicants] = useState([]);

  useEffect(() => {
    fetch('/api/jobs/mine', { headers: authHeader() })
      .then((res) => res.json())
      .then((data) => setJobs(Array.isArray(data) ? data : []))
      .catch(() => setJobs([]));
  }, [reloadKey]);

  async function toggle(id) {
    if (openId === id) return setOpenId(null);
    setOpenId(id);
    setApplicants([]);
    const res = await fetch(`/api/jobs/${id}/applicants`, { headers: authHeader() });
    const data = await res.json();
    setApplicants(Array.isArray(data) ? data : []);
  }

  async function setStatus(personId, status) {
    const res = await fetch(`/api/jobs/${openId}/applicants/${personId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setApplicants((list) =>
        list.map((p) => (p.id === personId ? { ...p, status } : p))
      );
    }
  }

  return (
    <div className="auth">
      <h2>My job posts</h2>
      {jobs.length === 0 && <p>You have not posted any jobs yet</p>}
      {jobs.map((job) => (
        <div key={job.id}>
          <button type="button" onClick={() => toggle(job.id)}>
            {job.title} · {job.applicants} applicant{job.applicants === 1 ? '' : 's'}
          </button>
          {openId === job.id && (
            <div>
              {applicants.length === 0 && <p>No applicants yet</p>}
              {applicants.map((person) => (
                <article key={person.id} className="job">
                  <h3>{person.name}</h3>
                  <p>{person.email}</p>
                                    {person.headline && <p><strong>{person.headline}</strong>{person.location && ` · ${person.location}`}</p>}
                  {person.bio && <p>{person.bio}</p>}
                  {person.match !== null && <strong className="match">{person.match}% match</strong>}
                  <div className="chips">
                    {person.skills.map((name) => <span key={name} className="chip">{name}</span>)}
                  </div>
                  <p>Status: <strong>{person.status}</strong></p>
                  <p>
                    <button type="button" onClick={() => setStatus(person.id, 'shortlisted')}>Shortlist</button>{' '}
                    <button type="button" onClick={() => setStatus(person.id, 'rejected')}>Reject</button>
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
