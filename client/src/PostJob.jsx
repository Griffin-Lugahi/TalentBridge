import { useEffect, useState } from 'react';

export default function PostJob({ onPosted }) {
  const [skills, setSkills] = useState([]);
  const [chosen, setChosen] = useState(new Set());
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetch('/api/skills')
      .then((res) => res.json())
      .then((data) => setSkills(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  function toggle(id) {
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChosen(next);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    setMessage(null);
    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        ...Object.fromEntries(new FormData(form)),
        skills: [...chosen],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      form.reset();
      setChosen(new Set());
      setMessage({ ok: true, text: 'Job posted. It now shows in My Job Posts and Browse Jobs.' });
      onPosted();
    } else {
      setMessage({ ok: false, text: data.error });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="post-form">
      <div className="form-grid">
        <label className="field">
          <span>Company name</span>
          <input name="company" placeholder="e.g. Datafy Inc." maxLength={100} required />
        </label>
        <label className="field">
          <span>Job title</span>
          <input name="title" placeholder="e.g. Frontend Developer" maxLength={150} required />
        </label>
        <label className="field full">
          <span>Location</span>
          <input name="location" placeholder="e.g. Nairobi, Kenya or Remote" maxLength={100} />
        </label>
        <label className="field full">
          <span>Description</span>
          <textarea name="description" placeholder="What will this person do?" rows={5} maxLength={5000} required />
        </label>
      </div>

      <div>
        <span className="field-label">Required skills</span>
        <p className="hint">Talent are matched against these, so pick the ones that really matter.</p>
        <div className="chips">
          {skills.map((skill) => (
            <label key={skill.id} className={chosen.has(skill.id) ? 'chip on' : 'chip'}>
              <input type="checkbox" checked={chosen.has(skill.id)} onChange={() => toggle(skill.id)} />
              {skill.name}
            </label>
          ))}
        </div>
      </div>

      {message && <p className={message.ok ? 'msg ok' : 'msg err'} role="alert">{message.text}</p>}
      <button>Post job</button>
    </form>
  );
}
