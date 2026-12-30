import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function MyProfile() {
  const [profile, setProfile] = useState({ headline: '', location: '', bio: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/profile', { headers: authHeader() })
      .then((res) => res.json())
      .then((data) =>
        setProfile({
          headline: data.headline ?? '',
          location: data.location ?? '',
          bio: data.bio ?? '',
        })
      )
      .catch(() => setMessage('Could not load your profile'));
  }, []);

  function change(e) {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  }

  async function save(e) {
    e.preventDefault();
    setMessage('');
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
  }

  const filled = Object.values(profile).filter((value) => value.trim()).length;
  const percent = Math.round((filled / 3) * 100);

  return (
    <form onSubmit={save} className="auth">
      <h2>My profile</h2>
      <div className="progress-wrap">
        <div className="progress-text">
          <span>Profile completeness</span>
          <strong>{percent}%</strong>
        </div>
        <div className="progress"><div style={{ width: `${percent}%` }} /></div>
      </div>
      <input name="headline" value={profile.headline} onChange={change} placeholder="Headline, e.g. Full Stack Developer" maxLength={120} />
      <input name="location" value={profile.location} onChange={change} placeholder="Location" maxLength={100} />
      <textarea name="bio" value={profile.bio} onChange={change} placeholder="A short bio" rows={4} maxLength={2000} />
      {message && <p role="alert">{message}</p>}
      <button>Save profile</button>
    </form>
  );
}
