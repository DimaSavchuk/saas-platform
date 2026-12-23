import { rateLimit } from 'express-rate-limit';
import { ENV } from '../config/env.js';

const createLimiter = (windowMinutes: number, limit: number) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => ENV.NODE_ENV === 'test',
    handler: (req, res) => {
      res.status(429).json({
        code: 429,
        message: 'Too many requests, please try again later',
      });
    },
  });

export const apiLimiter = createLimiter(15, 300);
export const authLimiter = createLimiter(15, 10);
export const inviteLimiter = createLimiter(60, 20);
export const refreshLimiter = createLimiter(15, 60);
