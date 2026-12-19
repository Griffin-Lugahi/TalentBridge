import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth, requireRole } from './middleware.js';

export const skillsRouter = Router();

skillsRouter.get('/', async (req, res) => {
  const result = await pool.query('SELECT id, name FROM skills ORDER BY name');
  res.json(result.rows);
});

skillsRouter.get('/mine', requireAuth, requireRole('talent'), async (req, res) => {
  const result = await pool.query('SELECT skill_id FROM talent_skills WHERE user_id = $1', [
    req.user.id,
  ]);
  res.json(result.rows.map((row) => row.skill_id));
});

skillsRouter.put('/mine', requireAuth, requireRole('talent'), async (req, res) => {
  const ids = req.body?.skillIds;
  if (!Array.isArray(ids) || !ids.every(Number.isInteger)) {
    return res.status(400).json({ error: 'skillIds must be a list of numbers' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM talent_skills WHERE user_id = $1', [req.user.id]);
    await client.query(
      'INSERT INTO talent_skills (user_id, skill_id) SELECT $1, unnest($2::int[])',
      [req.user.id, ids]
    );
    await client.query('COMMIT');
    res.json({ message: 'Skills saved' });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});
