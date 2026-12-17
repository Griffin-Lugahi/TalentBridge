import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

export const authRouter = Router();

authRouter.post('/signup', async (req, res) => {
  const { name, email, password, role } = req.body ?? {};
  const allText = [name, email, password].every(
    (value) => typeof value === 'string' && value.trim()
  );

  if (!allText || password.length < 8 || !['talent', 'employer'].includes(role)) {
    return res.status(400).json({
      error: 'Name, email, a password of 8+ characters and a valid role are required',
    });
  }

  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name.trim(), email.trim().toLowerCase(), hash, role]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'That email is already registered' });
    }
    throw err;
  }
});
