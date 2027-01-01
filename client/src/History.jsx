import { useEffect, useState } from 'react';

export default function History({ reloadKey }) {
  const [attempts, setAttempts] = useState([]);

  useEffect(() => {
    fetch('/api/assessments/history', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })
      .then((res) => res.json())
      .then((data) => setAttempts(Array.isArray(data) ? data : []))
      .catch(() => setAttempts([]));
  }, [reloadKey]);

  if (attempts.length === 0) return null;

  return (
    <div className="post-card">
      <h3>Your recent attempts</h3>
      {attempts.map((attempt) => (
        <div key={attempt.id} className="attempt">
          <span>{attempt.title}</span>
          <span className="meta">
            {attempt.score}/{attempt.total} · {new Date(attempt.created_at).toLocaleDateString()}
          </span>
          <span className={attempt.passed ? 'chip status-shortlisted' : 'chip status-rejected'}>
            {attempt.passed ? 'passed' : 'failed'}
          </span>
        </div>
      ))}
    </div>
  );
}
