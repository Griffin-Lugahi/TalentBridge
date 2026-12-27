import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth, requireRole } from './middleware.js';

export const profileRouter = Router();

const limits = { headline: 120, location: 100, bio: 2000 };

profileRouter.get('/', requireAuth, requireRole('talent'), async (req, res) => {
  const result = await pool.query(
    'SELECT headline, bio, location FROM talent_profiles WHERE user_id = $1',
    [req.user.id]
  );
  res.json(result.rows[0] ?? { headline: '', bio: '', location: '' });
});

profileRouter.put('/', requireAuth, requireRole('talent'), async (req, res) => {
  const values = {};
  for (const [field, max] of Object.entries(limits)) {
    const value = req.body?.[field] ?? '';
    if (typeof value !== 'string' || value.length > max) {
      return res.status(400).json({ error: `${field} must be text of at most ${max} characters` });
    }
    values[field] = value.trim();
  }

  // Create the profile the first time, update it after that
  await pool.query(
    `INSERT INTO talent_profiles (user_id, headline, bio, location)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) DO UPDATE
     SET headline = EXCLUDED.headline, bio = EXCLUDED.bio, location = EXCLUDED.location`,
    [req.user.id, values.headline, values.bio, values.location]
  );
  res.json({ message: 'Profile saved' });
});
