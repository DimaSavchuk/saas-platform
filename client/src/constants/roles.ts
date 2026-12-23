import type { Role } from '@/types/api';

export const ROLES_LIST: Role[] = ['OWNER', 'ADMIN', 'MEMBER', 'VIEWER'];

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

export const getAssignableRoles = (actorRole: Role) =>
  ROLES_LIST.filter(role => canManage(actorRole, role));
