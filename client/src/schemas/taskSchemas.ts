import { z } from 'zod';
import { TASK_PRIORITY_LIST, TASK_STATUS_LIST } from '@/constants/tasks';

export const taskSchema = z.object({
  projectId: z.string().min(1, 'Оберіть проєкт'),
  title: z
    .string()
    .trim()
    .min(1, 'Введіть назву задачі')
    .max(200, 'Максимум 200 символів'),
  description: z.string().trim().max(5000, 'Максимум 5000 символів'),
  status: z.enum(TASK_STATUS_LIST),
  priority: z.enum(TASK_PRIORITY_LIST),
  assigneeId: z.string(),
  dueDate: z.string(),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
