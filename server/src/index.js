import express from 'express';
import { apiNotFound, errorHandler } from './errors.js';
import { authLimiter } from './limits.js';
import helmet from 'helmet';
import { pool } from './db.js';
import { authRouter } from './auth.js';
import { requireAuth, requireRole } from './middleware.js';
import { jobsRouter } from './jobs.js';
import { skillsRouter } from './skills.js';
import { profileRouter } from './profile.js';
import { profileRouter } from './profile.js';

const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy
app.use(helmet());
app.use(express.json()); // lets us read JSON request bodies
app.use('/api/auth', authLimiter, authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/profile', profileRouter);
app.use('/api/profile', profileRouter);

// A first REST endpoint to check the server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'TalentBridge' });
});

app.get('/api/health/db', async (req, res) => {
  const result = await pool.query('SELECT COUNT(*) FROM users');
  res.json({ users: Number(result.rows[0].count) });
});

app.get('/api/employer-only', requireAuth, requireRole('employer'), (req, res) => {
  res.json({ message: 'Welcome, employer' });
});

app.use(express.static(new URL('../../client/dist', import.meta.url).pathname));

app.use('/api', apiNotFound);
app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
