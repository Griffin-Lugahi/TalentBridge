import { rateLimit } from 'express-rate-limit';

// Slow down password guessing on login and signup
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again in a few minutes' },
});
