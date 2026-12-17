import type { Types } from 'mongoose';
import type { Role } from '../constants/roles.js';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
      tenant?: {
        organizationId: Types.ObjectId;
        slug: string;
        membershipId: Types.ObjectId;
        role: Role;
      };
    }
  }
}

export {};
