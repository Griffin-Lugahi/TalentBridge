import { Router } from 'express';
import { pool } from './db.js';
import { scoreAnswers } from './scoring.js';
import { COOLDOWN_SECONDS, secondsUntilRetake } from './cooldown.js';
import { requireAuth, requireRole } from './middleware.js';

export const assessmentsRouter = Router();
assessmentsRouter.use(requireAuth, requireRole('talent'));

assessmentsRouter.param('id', (req, res, next, id) =>
  /^\d{1,9}$/.test(id) ? next() : res.status(400).json({ error: 'Invalid id' })
);

// The age is worked out in the database, so server clocks can never disagree
async function waitSeconds(userId, assessmentId) {
  const result = await pool.query(
    `SELECT passed, EXTRACT(EPOCH FROM (now() - created_at))::float AS age_seconds
     FROM attempts WHERE user_id = $1 AND assessment_id = $2
     ORDER BY created_at DESC LIMIT 1`,
    [userId, assessmentId]
  );
  return secondsUntilRetake(result.rows[0]);
}

function tooSoon(res, wait) {
  const minutes = Math.ceil(wait / 60);
  return res.status(429).json({
    error: `Please wait ${minutes} more minute${minutes === 1 ? '' : 's'} before retaking this assessment`,
    wait_seconds: wait,
  });
}

// Every assessment, with my best score, whether I passed and any wait left
assessmentsRouter.get('/', async (req, res) => {
  const result = await pool.query(
    `SELECT a.id, a.title, a.pass_percent, s.name AS skill,
            (SELECT COUNT(*)::int FROM questions q WHERE q.assessment_id = a.id) AS questions,
            (SELECT MAX(ROUND(100.0 * t.score / t.total))::int
             FROM attempts t WHERE t.assessment_id = a.id AND t.user_id = $1) AS best,
            COALESCE((SELECT BOOL_OR(t.passed)
                      FROM attempts t WHERE t.assessment_id = a.id AND t.user_id = $1), false) AS passed
     FROM assessments a JOIN skills s ON s.id = a.skill_id
     ORDER BY s.name`,
    [req.user.id]
  );
  const last = await pool.query(
    `SELECT DISTINCT ON (assessment_id) assessment_id, passed,
            EXTRACT(EPOCH FROM (now() - created_at))::float AS age_seconds
     FROM attempts WHERE user_id = $1
     ORDER BY assessment_id, created_at DESC`,
    [req.user.id]
  );
  const latest = new Map(last.rows.map((row) => [row.assessment_id, row]));
  res.json(result.rows.map((row) => ({ ...row, wait_seconds: secondsUntilRetake(latest.get(row.id)) })));
});

// My recent attempts, newest first
assessmentsRouter.get('/history', async (req, res) => {
  const result = await pool.query(
    `SELECT t.id, a.title, t.score, t.total, t.passed, t.created_at
     FROM attempts t JOIN assessments a ON a.id = t.assessment_id
     WHERE t.user_id = $1
     ORDER BY t.created_at DESC
     LIMIT 20`,
    [req.user.id]
  );
  res.json(result.rows);
});

// The questions for one assessment. The correct answers are never sent.
assessmentsRouter.get('/:id/questions', async (req, res) => {
  const assessment = await pool.query(
    `SELECT a.id, a.title, a.pass_percent, s.name AS skill
     FROM assessments a JOIN skills s ON s.id = a.skill_id WHERE a.id = $1`,
    [req.params.id]
  );
  if (!assessment.rows[0]) {
    return res.status(404).json({ error: 'Assessment not found' });
  }
  const wait = await waitSeconds(req.user.id, req.params.id);
  if (wait > 0) return tooSoon(res, wait);

  const questions = await pool.query(
    'SELECT id, prompt, options FROM questions WHERE assessment_id = $1 ORDER BY id',
    [req.params.id]
  );
  res.json({ ...assessment.rows[0], questions: questions.rows });
});

// Score a submitted quiz and record the attempt
assessmentsRouter.post('/:id/submit', async (req, res) => {
  const answers = req.body?.answers;
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return res.status(400).json({ error: 'answers must be an object' });
  }

  const assessment = await pool.query('SELECT id, pass_percent FROM assessments WHERE id = $1', [
    req.params.id,
  ]);
  if (!assessment.rows[0]) {
    return res.status(404).json({ error: 'Assessment not found' });
  }
  const wait = await waitSeconds(req.user.id, req.params.id);
  if (wait > 0) return tooSoon(res, wait);

  const questions = await pool.query(
    'SELECT id, correct_index FROM questions WHERE assessment_id = $1',
    [req.params.id]
  );

  const { score, total } = scoreAnswers(questions.rows, answers);
  const percent = total ? Math.round((100 * score) / total) : 0;
  const passed = total > 0 && percent >= assessment.rows[0].pass_percent;

  await pool.query(
    'INSERT INTO attempts (user_id, assessment_id, score, total, passed) VALUES ($1, $2, $3, $4, $5)',
    [req.user.id, req.params.id, score, total, passed]
  );

  // Passing adds the skill to the talent's profile and marks it as verified
  if (passed) {
    await pool.query(
      `INSERT INTO talent_skills (user_id, skill_id, verified)
       SELECT $1, skill_id, true FROM assessments WHERE id = $2
       ON CONFLICT (user_id, skill_id) DO UPDATE SET verified = true`,
      [req.user.id, req.params.id]
    );
  }

  res.status(201).json({
    score,
    total,
    percent,
    passed,
    pass_percent: assessment.rows[0].pass_percent,
    wait_seconds: passed ? 0 : COOLDOWN_SECONDS,
  });
});
