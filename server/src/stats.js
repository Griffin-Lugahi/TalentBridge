import { Router } from 'express';
import { pool } from './db.js';

export const statsRouter = Router();

// Public counts for the landing page
statsRouter.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT (SELECT COUNT(*)::int FROM jobs) AS jobs,
            (SELECT COUNT(*)::int FROM users WHERE role = 'talent') AS talent,
            (SELECT COUNT(*)::int FROM companies) AS companies`
  );
  res.json(result.rows[0]);
});
