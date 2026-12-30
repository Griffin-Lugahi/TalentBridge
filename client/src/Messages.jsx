import { useEffect, useState } from 'react';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

export default function Messages({ user, onRead }) {
  const [contacts, setContacts] = useState([]);
  const [current, setCurrent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  // Contacts, with their unread counts, refreshed every 10 seconds
  useEffect(() => {
    const load = () =>
      fetch('/api/messages/contacts', { headers: authHeader() })
        .then((res) => res.json())
        .then((data) => Array.isArray(data) && setContacts(data))
        .catch(() => setError('Could not load your contacts'));
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  // Load the open conversation now, then check for new messages every 5 seconds.
  // The server marks them as read when they are loaded.
  useEffect(() => {
    if (!current) return undefined;
    let active = true;
    const load = () =>
      fetch(`/api/messages/${current.id}`, { headers: authHeader() })
        .then((res) => res.json())
        .then((data) => {
          if (!active || !Array.isArray(data)) return;
          setMessages(data);
          setContacts((list) => list.map((p) => (p.id === current.id ? { ...p, unread: 0 } : p)));
          onRead?.();
        })
        .catch(() => {});
    setMessages([]);
    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [current]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setError('');
    const res = await fetch(`/api/messages/${current.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ body: text }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessages((list) => [...list, data]);
      setText('');
    } else {
      setError(data.error);
    }
  }

  return (
    <div className="messages">
      <div className="contacts">
        {contacts.length === 0 && (
          <p>
            {user.role === 'talent'
              ? 'Apply for a job to start a conversation with the employer.'
              : 'You can message people once they apply to one of your jobs.'}
          </p>
        )}
        {contacts.map((person) => (
          <button
            key={person.id}
            className={current?.id === person.id ? 'active' : ''}
            onClick={() => setCurrent(person)}
          >
            <span>
              {person.name}
              {person.unread > 0 && <span className="count">{person.unread}</span>}
            </span>
            <small>{person.role}</small>
          </button>
        ))}
      </div>

      <div className="thread">
        {!current && <p>Choose someone to message</p>}
        {current && (
          <>
            <h3>{current.name}</h3>
            <div className="bubbles">
              {messages.length === 0 && <p>No messages yet. Say hello!</p>}
              {messages.map((m) => (
                <p key={m.id} className={m.sender_id === user.id ? 'bubble mine' : 'bubble'}>
                  {m.body}
                </p>
              ))}
            </div>
            <form onSubmit={send} className="composer">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" maxLength={2000} />
              <button>Send</button>
            </form>
            {error && <p role="alert">{error}</p>}
          </>
        )}
      </div>
    </div>
  );
}
