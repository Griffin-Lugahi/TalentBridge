import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function EmployerJobs({ reloadKey }) {
  const [jobs, setJobs] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    fetch('/api/jobs/mine', { headers: authHeader() })
      .then((res) => res.json())
      .then((data) => setJobs(Array.isArray(data) ? data : []))
      .catch(() => setJobs([]))
      .finally(() => setLoaded(true));
  }, [reloadKey]);

  async function toggle(id) {
    if (openId === id) return setOpenId(null);
    setOpenId(id);
    setApplicants([]);
    setLoadingApplicants(true);
    try {
      const res = await fetch(`/api/jobs/${id}/applicants`, { headers: authHeader() });
      const data = await res.json();
      setApplicants(Array.isArray(data) ? data : []);
    } catch {
      setApplicants([]);
    }
    setLoadingApplicants(false);
  }

  async function setStatus(personId, status) {
    const res = await fetch(`/api/jobs/${openId}/applicants/${personId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setApplicants((list) => list.map((p) => (p.id === personId ? { ...p, status } : p)));
    }
  }

  if (loaded && jobs.length === 0) {
    return <div className="post-card"><p className="meta">You have not posted any jobs yet. Use Post a Job in the menu to add your first one.</p></div>;
  }

  return (
    <div className="stack">
      {jobs.map((job) => (
        <article key={job.id} className="post-card">
          <div className="post-head">
            <div>
              <h3>{job.title}</h3>
              <p>
                {job.location || 'No location'} · Posted {new Date(job.created_at).toLocaleDateString()}
              </p>
            </div>
            <button type="button" className="btn-outline" onClick={() => toggle(job.id)}>
              {openId === job.id ? 'Hide' : 'View'} applicants ({job.applicants})
            </button>
          </div>

          {openId === job.id && (
            <div className="applicants">
              {loadingApplicants && <p className="meta">Loading applicants…</p>}
              {!loadingApplicants && applicants.length === 0 && <p className="meta">No applicants yet</p>}
              {applicants.map((person) => (
                <div key={person.id} className="applicant">
                  <span className="avatar">{person.name.charAt(0).toUpperCase()}</span>
                  <div>
                    <h4>{person.name}</h4>
                    {person.headline && (
                      <p><strong>{person.headline}</strong>{person.location && ` · ${person.location}`}</p>
                    )}
                    <p>{person.email}</p>
                    {person.bio && <p>{person.bio}</p>}
                    <div className="chips">
                      {person.skills.map((name) => { const ok = person.verified_skills?.includes(name); return <span key={name} className={ok ? "chip verified" : "chip"}>{ok ? "✓ " : ""}{name}</span>; })}
                    </div>
                    <div className="actions">
                      <button
                        type="button"
                        className="btn-sm"
                        disabled={person.status === 'shortlisted'}
                        onClick={() => setStatus(person.id, 'shortlisted')}
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-danger"
                        disabled={person.status === 'rejected'}
                        onClick={() => setStatus(person.id, 'rejected')}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                  <div className="side">
                    {person.match !== null && <div className="badge">{person.match}%<small>Match</small></div>}
                    <span className={`chip status-${person.status}`}>{person.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
