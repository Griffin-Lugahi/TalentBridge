import { Router } from 'express';
import { pool } from './db.js';
import { requireAuth, requireRole } from './middleware.js';

export const assessmentsRouter = Router();
assessmentsRouter.use(requireAuth, requireRole('talent'));

assessmentsRouter.param('id', (req, res, next, id) =>
  /^\d{1,9}$/.test(id) ? next() : res.status(400).json({ error: 'Invalid id' })
);

// Every assessment, with my best score and whether I have passed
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
  const questions = await pool.query(
    'SELECT id, prompt, options FROM questions WHERE assessment_id = $1 ORDER BY id',
    [req.params.id]
  );
  res.json({ ...assessment.rows[0], questions: questions.rows });
});
