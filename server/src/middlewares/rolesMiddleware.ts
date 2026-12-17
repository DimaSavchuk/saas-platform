import type { RequestHandler } from 'express';
import { ROLE_LEVEL, type Role } from '../constants/roles.js';
import { HttpError } from '../helpers/HttpError.js';

export const hasRole = (role: Role, minRole: Role) =>
  ROLE_LEVEL[role] >= ROLE_LEVEL[minRole];

export const rolesMiddleware =
  (minRole: Role): RequestHandler =>
  (req, res, next) => {
    if (!req.tenant) {
      throw new HttpError(500, 'Tenant context is missing');
    }

    if (!hasRole(req.tenant.role, minRole)) {
      throw new HttpError(403, 'Forbidden');
    }

    next();
  };
