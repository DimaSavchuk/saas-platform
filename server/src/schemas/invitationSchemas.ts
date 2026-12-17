import { z } from 'zod';
import { ROLES_LIST } from '../constants/roles.js';

export const createInvitationSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  role: z.enum(ROLES_LIST),
});

export type CreateInvitationBody = z.infer<typeof createInvitationSchema>;
