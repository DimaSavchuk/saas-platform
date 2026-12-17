import { ROLES, ROLE_LEVEL, type Role } from '../constants/roles.js';

export const canManage = (
  actorRole: Role,
  targetRole: Role,
  newRole?: Role
) => {
  if (actorRole === ROLES.OWNER) {
    return true;
  }

  const actorLevel = ROLE_LEVEL[actorRole];

  return (
    ROLE_LEVEL[targetRole] < actorLevel &&
    (!newRole || ROLE_LEVEL[newRole] < actorLevel)
  );
};
