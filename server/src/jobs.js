import { Router } from 'express';
import { pool } from './db.js';
import { optionalAuth, requireAuth, requireRole } from './middleware.js';

export const jobsRouter = Router();
const filled = (v) => typeof v === 'string' && v.trim();

// Anyone can browse. Logged-in talent also get a match percentage.
jobsRouter.get('/', optionalAuth, async (req, res) => {
  const talentId = req.user?.role === 'talent' ? req.user.id : null;
  const result = await pool.query(
    `SELECT jobs.id, jobs.title, jobs.description, jobs.location,
            companies.name AS company,
            COALESCE((SELECT array_agg(s.name ORDER BY s.name)
                      FROM job_skills js JOIN skills s ON s.id = js.skill_id
                      WHERE js.job_id = jobs.id), '{}') AS skills,
            CASE WHEN $1::int IS NULL THEN NULL ELSE
              (SELECT ROUND(100.0 * COUNT(ts.skill_id) / COUNT(*))::int
               FROM job_skills js
               LEFT JOIN talent_skills ts
                 ON ts.skill_id = js.skill_id AND ts.user_id = $1::int
               WHERE js.job_id = jobs.id
               HAVING COUNT(*) > 0)
            END AS match
     FROM jobs JOIN companies ON companies.id = jobs.company_id
     ORDER BY jobs.created_at DESC`,
    [talentId]
  );
  res.json(result.rows);
});

// Only employers can post
jobsRouter.post('/', requireAuth, requireRole('employer'), limitLengths, async (req, res) => {
  const { company, title, description, location, skills = [] } = req.body ?? {};
  if (![company, title, description].every(filled)) {
    return res.status(400).json({ error: 'Company, title and description are required' });
  }
  if (!Array.isArray(skills) || !skills.every(Number.isInteger)) {
    return res.status(400).json({ error: 'skills must be a list of numbers' });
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
    [found.rows[0].id, title.trim(), description.trim(), location || null]
  );
  await pool.query(
    'INSERT INTO job_skills (job_id, skill_id) SELECT $1, unnest($2::int[])',
    [job.rows[0].id, skills]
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

// An employer's own jobs, with how many people applied
jobsRouter.get('/mine', requireAuth, requireRole('employer'), async (req, res) => {
  const result = await pool.query(
    `SELECT jobs.id, jobs.title, jobs.location, jobs.created_at,
            (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = jobs.id) AS applicants
     FROM jobs JOIN companies ON companies.id = jobs.company_id
     WHERE companies.owner_id = $1
     ORDER BY jobs.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// Who applied to one of my jobs, with their skills and match
jobsRouter.get('/:id/applicants', requireAuth, requireRole('employer'), async (req, res) => {
  const owned = await pool.query(
    `SELECT 1 FROM jobs JOIN companies ON companies.id = jobs.company_id
     WHERE jobs.id = $1 AND companies.owner_id = $2`,
    [req.params.id, req.user.id]
  );
  if (!owned.rows[0]) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const result = await pool.query(
    `SELECT u.id, u.name, u.email, a.status, a.created_at, tp.headline, tp.location, tp.bio,
            COALESCE((SELECT array_agg(s.name ORDER BY s.name)
                      FROM talent_skills ts JOIN skills s ON s.id = ts.skill_id
                      WHERE ts.user_id = u.id), '{}') AS skills,
COALESCE((SELECT array_agg(s2.name ORDER BY s2.name) FROM talent_skills ts2 JOIN skills s2 ON s2.id = ts2.skill_id WHERE ts2.user_id = u.id AND ts2.verified), '{}') AS verified_skills,
            (SELECT ROUND(100.0 * COUNT(ts.skill_id) / COUNT(*))::int
             FROM job_skills js
             LEFT JOIN talent_skills ts ON ts.skill_id = js.skill_id AND ts.user_id = u.id
             WHERE js.job_id = a.job_id
             HAVING COUNT(*) > 0) AS match
     FROM applications a JOIN users u ON u.id = a.user_id LEFT JOIN talent_profiles tp ON tp.user_id = u.id
     WHERE a.job_id = $1
     ORDER BY a.created_at`,
    [req.params.id]
  );
  res.json(result.rows);
});

// Employers update an applicant's status
jobsRouter.patch('/:id/applicants/:userId', requireAuth, requireRole('employer'), async (req, res) => {
  const status = req.body?.status;
  if (!['submitted', 'shortlisted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be submitted, shortlisted or rejected' });
  }

  const result = await pool.query(
    `UPDATE applications SET status = $1
     WHERE job_id = $2 AND user_id = $3
       AND job_id IN (SELECT jobs.id FROM jobs
                      JOIN companies ON companies.id = jobs.company_id
                      WHERE companies.owner_id = $4)
     RETURNING status`,
    [status, req.params.id, req.params.userId, req.user.id]
  );
  if (!result.rows[0]) {
    return res.status(404).json({ error: 'Application not found' });
  }
  res.json(result.rows[0]);
});

// The jobs a talent has applied for, with the employer's decision
jobsRouter.get('/applied', requireAuth, requireRole('talent'), async (req, res) => {
  const result = await pool.query(
    `SELECT jobs.id, jobs.title, companies.name AS company,
            applications.status, applications.created_at
     FROM applications
     JOIN jobs ON jobs.id = applications.job_id
     JOIN companies ON companies.id = jobs.company_id
     WHERE applications.user_id = $1
     ORDER BY applications.created_at DESC`,
    [req.user.id]
  );
  res.json(result.rows);
});

// Reject ids that are not plain numbers before they reach the database
const isId = (value) => /^\d{1,9}$/.test(value);
jobsRouter.param('id', (req, res, next, id) =>
  isId(id) ? next() : res.status(400).json({ error: 'Invalid id' })
);
jobsRouter.param('userId', (req, res, next, id) =>
  isId(id) ? next() : res.status(400).json({ error: 'Invalid id' })
);

// Stop huge text from being stored
function limitLengths(req, res, next) {
  const limits = { company: 100, title: 150, location: 100, description: 5000 };
  for (const [field, max] of Object.entries(limits)) {
    const value = req.body?.[field];
    if (typeof value === 'string' && value.length > max) {
      return res.status(400).json({ error: `${field} must be at most ${max} characters` });
    }
  }
  next();
}
