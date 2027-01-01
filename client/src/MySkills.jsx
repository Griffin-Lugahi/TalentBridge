import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function MySkills({ onSaved }) {
  const [skills, setSkills] = useState([]);
  const [chosen, setChosen] = useState(new Set());
  const [verified, setVerified] = useState(new Set());
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/skills').then((res) => res.json()),
      fetch('/api/skills/mine', { headers: authHeader() }).then((res) => res.json()),
      fetch('/api/skills/verified', { headers: authHeader() }).then((res) => res.json()),
    ])
      .then(([all, mine, proven]) => {
        setSkills(all);
        setChosen(new Set(mine));
        setVerified(new Set(proven));
      })
      .catch(() => setMessage('Could not load skills'));
  }, []);

  function toggle(id) {
    if (verified.has(id)) return;
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChosen(next);
  }

  async function save() {
    const res = await fetch('/api/skills/mine', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ skillIds: [...chosen] }),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    if (res.ok) onSaved();
  }

  return (
    <div className="auth">
      <h2>My skills</h2>
      <p className="hint">Skills marked with a tick are verified by an assessment and cannot be removed.</p>
      <div className="chips">
        {skills.map((skill) => (
          <label
            key={skill.id}
            className={`chip${chosen.has(skill.id) ? ' on' : ''}${verified.has(skill.id) ? ' verified' : ''}`}
          >
            <input
              type="checkbox"
              checked={chosen.has(skill.id)}
              disabled={verified.has(skill.id)}
              onChange={() => toggle(skill.id)}
            />
            {verified.has(skill.id) && '✓ '}{skill.name}
          </label>
        ))}
      </div>
      {message && <p role="alert">{message}</p>}
      <button onClick={save}>Save skills</button>
    </div>
  );
}
