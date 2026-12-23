import type { ProjectStatus } from '@/types/api';

export const PROJECT_STATUS_LIST = [
  'ACTIVE',
  'ARCHIVED',
] as const satisfies ProjectStatus[];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  ACTIVE: 'Активний',
  ARCHIVED: 'В архіві',
};
