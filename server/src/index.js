import express from 'express';
import helmet from 'helmet';
import { pool } from './db.js';
import { authRouter } from './auth.js';
import { jobsRouter } from './jobs.js';
import { skillsRouter } from './skills.js';
import { profileRouter } from './profile.js';
import { assessmentsRouter } from './assessments.js';
import { statsRouter } from './stats.js';
import { messagesRouter } from './messages.js';
import { authLimiter } from './limits.js';
import { requireAuth, requireRole } from './middleware.js';
import { apiNotFound, errorHandler } from './errors.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // Render sits behind a proxy
app.use(helmet());
app.use(express.json()); // lets us read JSON request bodies

app.use('/api/auth', authLimiter, authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/profile', profileRouter);
app.use('/api/assessments', assessmentsRouter);
app.use('/api/stats', statsRouter);
app.use('/api/messages', messagesRouter);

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

// Serve the built React app, then answer unknown /api routes in JSON
app.use(express.static(new URL('../../client/dist', import.meta.url).pathname));
app.use('/api', apiNotFound);
app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
