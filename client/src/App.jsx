import { useEffect, useState } from 'react';
import Jobs from './Jobs.jsx';
import Auth from './Auth.jsx';

export default function App() {
  const [status, setStatus] = useState('Checking the server…');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error('Bad response');
        return res.json();
      })
      .then((data) => setStatus(`Server is ${data.status}`))
      .catch(() => setStatus('Cannot reach the server. Is it running?'));
  }, []);

  return (
    <main>
      <h1>TalentBridge</h1>
      <p>Where skilled talent meets the right opportunity.</p>
      <p>{status}</p>
      <Auth />
      <Jobs />
    </main>
  );
}
