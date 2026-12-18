import { z } from 'zod';
import { TASK_PRIORITY_LIST, TASK_STATUS_LIST } from '../constants/tasks.js';
import { objectId, paginationQuery } from './commonSchemas.js';

const taskFields = {
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000),
  status: z.enum(TASK_STATUS_LIST),
  priority: z.enum(TASK_PRIORITY_LIST),
  assigneeId: objectId.nullable(),
  dueDate: z.coerce.date().nullable(),
};

export const createTaskSchema = z.object({
  projectId: objectId,
  title: taskFields.title,
  description: taskFields.description.optional(),
  status: taskFields.status.optional(),
  priority: taskFields.priority.optional(),
  assigneeId: taskFields.assigneeId.optional(),
  dueDate: taskFields.dueDate.optional(),
});

export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .refine(body => Object.keys(body).length > 0, 'Body must not be empty');

export const tasksQuerySchema = paginationQuery.extend({
  projectId: objectId.optional(),
  status: z.enum(TASK_STATUS_LIST).optional(),
  priority: z.enum(TASK_PRIORITY_LIST).optional(),
  assigneeId: z.union([objectId, z.literal('me')]).optional(),
  sort: z
    .enum(['createdAt', '-createdAt', 'dueDate', '-dueDate'])
    .default('-createdAt'),
});

export type CreateTaskBody = z.infer<typeof createTaskSchema>;
export type UpdateTaskBody = z.infer<typeof updateTaskSchema>;
export type TasksQuery = z.infer<typeof tasksQuerySchema>;
