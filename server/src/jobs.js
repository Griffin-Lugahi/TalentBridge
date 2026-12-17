import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth, requireRole } from './middleware.js';

export const jobsRouter = Router();
const filled = (v) => typeof v === 'string' && v.trim();

// Anyone can browse jobs
jobsRouter.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT jobs.id, title, description, location, companies.name AS company
     FROM jobs JOIN companies ON companies.id = jobs.company_id
     ORDER BY jobs.created_at DESC`
  );
  res.json(result.rows);
});

// Only employers can post
jobsRouter.post('/', requireAuth, requireRole('employer'), async (req, res) => {
  const { company, title, description, location } = req.body ?? {};
  if (![company, title, description].every(filled)) {
    return res.status(400).json({ error: 'Company, title and description are required' });
  }

  // Reuse this employer's company, or create it
  let found = await pool.query('SELECT id FROM companies WHERE owner_id = $1', [req.user.id]);
  if (!found.rows[0]) {
    found = await pool.query(
      'INSERT INTO companies (owner_id, name) VALUES ($1, $2) RETURNING id',
      [req.user.id, company.trim()]
    );
  }

  const job = await pool.query(
    `INSERT INTO jobs (company_id, title, description, location)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [found.rows[0].id, title.trim(), description.trim(), location ?? null]
  );
  res.status(201).json(job.rows[0]);
});

// Only talent can apply
jobsRouter.post('/:id/apply', requireAuth, requireRole('talent'), async (req, res) => {
  try {
    await pool.query('INSERT INTO applications (job_id, user_id) VALUES ($1, $2)', [
      req.params.id,
      req.user.id,
    ]);
    res.status(201).json({ message: 'Application sent' });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You already applied' });
    }
    throw err;
  }
});
