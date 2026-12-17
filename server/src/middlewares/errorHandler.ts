import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ENV } from '../config/env.js';
import { HttpError } from '../helpers/HttpError.js';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ code: 404, message: 'Route not found' });
};

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({
      code: error.status,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
    return;
  }

  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ code: 400, message: 'Invalid JSON' });
    return;
  }

  if (error?.code === 11000) {
    res.status(409).json({ code: 409, message: 'Already exists' });
    return;
  }

  console.error(error);
  res.status(500).json({
    code: 500,
    message: 'Internal server error',
    ...(ENV.NODE_ENV === 'development' ? { stack: error?.stack } : {}),
  });
};
