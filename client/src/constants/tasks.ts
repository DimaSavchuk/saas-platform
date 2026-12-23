import type { TaskPriority, TaskStatus } from '@/types/api';

export const TASK_STATUS_LIST = [
  'TODO',
  'IN_PROGRESS',
  'DONE',
] as const satisfies TaskStatus[];

export const TASK_PRIORITY_LIST = [
  'LOW',
  'MEDIUM',
  'HIGH',
] as const satisfies TaskPriority[];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'Зробити',
  IN_PROGRESS: 'В роботі',
  DONE: 'Готово',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: 'Низький',
  MEDIUM: 'Середній',
  HIGH: 'Високий',
};

export const TASK_PRIORITY_VARIANTS: Record<
  TaskPriority,
  'outline' | 'subtle' | 'solid'
> = {
  LOW: 'outline',
  MEDIUM: 'subtle',
  HIGH: 'solid',
};
