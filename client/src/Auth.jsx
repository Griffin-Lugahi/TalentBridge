import { useState } from 'react';

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function Auth({ user, setUser }) {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const form = Object.fromEntries(new FormData(e.target));
    try {
      if (isSignup) await post('/api/auth/signup', form);
      const data = await post('/api/auth/login', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  function logOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  if (user) {
    return <p>Welcome, {user.name} ({user.role}) <button onClick={logOut}>Log out</button></p>;
  }

  return (
    <form onSubmit={handleSubmit} className="auth">
      <h2>{isSignup ? 'Sign up' : 'Log in'}</h2>
      {isSignup && <input name="name" placeholder="Full name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input
        name="password"
        type={showPassword ? 'text' : 'password'}
        placeholder="Password"
        minLength={8}
        required
      />
      <label className="show">
        <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
        Show password
      </label>
      {isSignup && (
        <select name="role">
          <option value="talent">I am looking for work</option>
          <option value="employer">I am hiring</option>
        </select>
      )}
      {error && <p role="alert">{error}</p>}
      <button>{isSignup ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  );
}
