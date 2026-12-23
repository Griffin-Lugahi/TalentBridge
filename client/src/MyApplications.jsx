import { useEffect, useState } from 'react';

export default function MyApplications({ reloadKey }) {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetch('/api/jobs/applied', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((res) => res.json())
      .then((data) => setApplications(Array.isArray(data) ? data : []))
      .catch(() => setApplications([]));
  }, [reloadKey]);

  return (
    <div className="auth">
      <h2>My applications</h2>
      {applications.length === 0 && <p>You have not applied for any jobs yet</p>}
      {applications.map((app) => (
        <p key={app.id}>
          <strong>{app.title}</strong> at {app.company} · <span className="chip">{app.status}</span>
        </p>
      ))}
    </div>
  );
}
