import { z } from 'zod';
import { PROJECT_STATUS_LIST } from '../constants/projects.js';
import { paginationQuery } from './commonSchemas.js';

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional(),
});

export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    description: z.string().trim().max(2000),
    status: z.enum(PROJECT_STATUS_LIST),
  })
  .partial()
  .refine(body => Object.keys(body).length > 0, 'Body must not be empty');

export const projectsQuerySchema = paginationQuery.extend({
  status: z.enum(PROJECT_STATUS_LIST).optional(),
});

export type CreateProjectBody = z.infer<typeof createProjectSchema>;
export type UpdateProjectBody = z.infer<typeof updateProjectSchema>;
export type ProjectsQuery = z.infer<typeof projectsQuerySchema>;
