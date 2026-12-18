import { useState } from 'react';

export default function PostJob({ onPosted }) {
  const [message, setMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    setMessage('');
    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json();
    if (res.ok) {
      form.reset();
      setMessage('Job posted');
      onPosted();
    } else {
      setMessage(data.error);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth">
      <h2>Post a job</h2>
      <input name="company" placeholder="Company name" required />
      <input name="title" placeholder="Job title" required />
      <input name="location" placeholder="Location" />
      <textarea name="description" placeholder="Description" rows={4} required />
      {message && <p role="alert">{message}</p>}
      <button>Post job</button>
    </form>
  );
}
