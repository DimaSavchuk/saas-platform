import type { RequestHandler } from 'express';
import { HttpError } from '../helpers/HttpError.js';
import { verifyAccessToken } from '../helpers/tokens.js';

export const authMiddleware: RequestHandler = (req, res, next) => {
  const [type, token] = req.headers.authorization?.split(' ') ?? [];

  if (type !== 'Bearer' || !token) {
    throw new HttpError(401, 'Not authorized');
  }

  try {
    const { sub } = verifyAccessToken(token);
    req.user = { id: sub };
  } catch {
    throw new HttpError(401, 'Not authorized');
  }

  next();
};
