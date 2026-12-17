import type { RequestHandler } from 'express';
import { isValidObjectId } from 'mongoose';
import { HttpError } from '../helpers/HttpError.js';

export const isValidId =
  (paramName = 'id'): RequestHandler =>
  (req, res, next) => {
    if (!isValidObjectId(req.params[paramName])) {
      throw new HttpError(404, 'Not found');
    }
    next();
  };
