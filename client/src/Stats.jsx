import { useEffect, useState } from 'react';

export default function Stats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/stats')
      .then((res) => res.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  if (!stats) return null;

  return (
    <div className="stats">
      <div><strong>{stats.jobs}</strong><span>Open jobs</span></div>
      <div><strong>{stats.talent}</strong><span>Talent</span></div>
      <div><strong>{stats.companies}</strong><span>Companies</span></div>
    </div>
  );
}
