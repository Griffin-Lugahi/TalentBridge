import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth } from './middleware.js';

export const messagesRouter = Router();
messagesRouter.use(requireAuth);

// People I am allowed to message: employers I applied to, and my applicants
const CONTACTS = `
  SELECT c.owner_id AS id
  FROM applications a
  JOIN jobs j ON j.id = a.job_id
  JOIN companies c ON c.id = j.company_id
  WHERE a.user_id = $1
  UNION
  SELECT a.user_id AS id
  FROM applications a
  JOIN jobs j ON j.id = a.job_id
  JOIN companies c ON c.id = j.company_id
  WHERE c.owner_id = $1`;

messagesRouter.param('userId', (req, res, next, id) =>
  /^\d{1,9}$/.test(id) ? next() : res.status(400).json({ error: 'Invalid id' })
);

// Contacts, each with the number of messages I have not read yet
messagesRouter.get('/contacts', async (req, res) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.role,
            (SELECT COUNT(*)::int FROM messages m
             WHERE m.sender_id = u.id AND m.recipient_id = $1 AND m.read_at IS NULL) AS unread
     FROM users u
     WHERE u.id IN (${CONTACTS})
     ORDER BY u.name`,
    [req.user.id]
  );
  res.json(result.rows);
});

// Total unread, for the badge in the sidebar
messagesRouter.get('/unread', async (req, res) => {
  const result = await pool.query(
    'SELECT COUNT(*)::int AS total FROM messages WHERE recipient_id = $1 AND read_at IS NULL',
    [req.user.id]
  );
  res.json(result.rows[0]);
});

async function allowed(me, other) {
  const result = await pool.query(
    `SELECT 1 FROM (${CONTACTS}) AS contacts WHERE id = $2`,
    [me, other]
  );
  return result.rows.length > 0;
}

// Opening a conversation marks the other person's messages as read
messagesRouter.get('/:userId', async (req, res) => {
  if (!(await allowed(req.user.id, req.params.userId))) {
    return res.status(403).json({ error: 'You cannot message this person' });
  }
  await pool.query(
    `UPDATE messages SET read_at = now()
     WHERE recipient_id = $1 AND sender_id = $2 AND read_at IS NULL`,
    [req.user.id, req.params.userId]
  );
  const result = await pool.query(
    `SELECT id, sender_id, body, created_at FROM messages
     WHERE (sender_id = $1 AND recipient_id = $2) OR (sender_id = $2 AND recipient_id = $1)
     ORDER BY created_at, id`,
    [req.user.id, req.params.userId]
  );
  res.json(result.rows);
});

messagesRouter.post('/:userId', async (req, res) => {
  const body = req.body?.body;
  if (typeof body !== 'string' || !body.trim() || body.length > 2000) {
    return res.status(400).json({ error: 'Write a message of up to 2000 characters' });
  }
  if (!(await allowed(req.user.id, req.params.userId))) {
    return res.status(403).json({ error: 'You cannot message this person' });
  }
  const result = await pool.query(
    `INSERT INTO messages (sender_id, recipient_id, body) VALUES ($1, $2, $3)
     RETURNING id, sender_id, body, created_at`,
    [req.user.id, req.params.userId, body.trim()]
  );
  res.status(201).json(result.rows[0]);
});
