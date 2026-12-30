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
    <div className="applications">
      {applications.length === 0 && <p>You have not applied for any jobs yet</p>}
      {applications.map((app) => (
        <div key={app.id} className="app-row">
          <div>
            <strong>{app.title}</strong>
            <p>{app.company}</p>
          </div>
          <span className={`chip status-${app.status}`}>{app.status}</span>
        </div>
      ))}
    </div>
  );
}
