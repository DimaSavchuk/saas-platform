import { z } from 'zod';
import { ROLES_LIST } from '@/constants/roles';
import { emailField } from './fields';

export const createInvitationSchema = z.object({
  email: emailField,
  role: z.enum(ROLES_LIST),
});
