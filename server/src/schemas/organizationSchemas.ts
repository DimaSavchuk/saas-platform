import { z } from 'zod';
import { ROLES_LIST } from '../constants/roles.js';

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(ROLES_LIST),
});

export type CreateOrganizationBody = z.infer<typeof createOrganizationSchema>;
export type UpdateMemberRoleBody = z.infer<typeof updateMemberRoleSchema>;
