import type { RequestHandler } from 'express';
import { z } from 'zod';
import { HttpError } from '../helpers/HttpError.js';

export const validateBody =
  (schema: z.ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      throw new HttpError(
        400,
        'Validation error',
        z.flattenError(result.error).fieldErrors
      );
    }

    req.body = result.data;
    next();
  };
