import type { Role } from '@/types/api';

export const ROLES_LIST = [
  'OWNER',
  'ADMIN',
  'MEMBER',
  'VIEWER',
] as const satisfies Role[];

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Власник',
  ADMIN: 'Адміністратор',
  MEMBER: 'Учасник',
  VIEWER: 'Глядач',
};

const ROLE_LEVEL: Record<Role, number> = {
  OWNER: 4,
  ADMIN: 3,
  MEMBER: 2,
  VIEWER: 1,
};

export const canManage = (actorRole: Role, targetRole: Role) =>
  actorRole === 'OWNER' ||
  (ROLE_LEVEL[actorRole] >= ROLE_LEVEL.ADMIN &&
    ROLE_LEVEL[targetRole] < ROLE_LEVEL[actorRole]);

export const getAssignableRoles = (actorRole: Role): Role[] =>
  ROLES_LIST.filter(role => canManage(actorRole, role));

export const canInvite = (role: Role) => ROLE_LEVEL[role] >= ROLE_LEVEL.ADMIN;

export const canManageProjects = (role: Role) =>
  ROLE_LEVEL[role] >= ROLE_LEVEL.ADMIN;

export const canEditTasks = (role: Role) =>
  ROLE_LEVEL[role] >= ROLE_LEVEL.MEMBER;

export const canManageOrganization = (role: Role) =>
  ROLE_LEVEL[role] >= ROLE_LEVEL.ADMIN;
