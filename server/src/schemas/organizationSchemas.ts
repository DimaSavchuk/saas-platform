import { z } from 'zod';
import { ROLES_LIST } from '../constants/roles.js';
import { SLUG_REGEX } from '../models/OrganizationModel.js';
import { objectId } from './commonSchemas.js';

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(100),
});

export const updateOrganizationSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3)
      .max(48)
      .regex(SLUG_REGEX, 'Only a-z, 0-9 and single dashes'),
  })
  .partial()
  .refine(body => Object.keys(body).length > 0, 'Body must not be empty');

export const updateMemberRoleSchema = z.object({
  role: z.enum(ROLES_LIST),
});

export const transferOwnershipSchema = z.object({
  memberId: objectId,
});

export type CreateOrganizationBody = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationBody = z.infer<typeof updateOrganizationSchema>;
export type UpdateMemberRoleBody = z.infer<typeof updateMemberRoleSchema>;
