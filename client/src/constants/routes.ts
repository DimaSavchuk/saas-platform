export const ROUTER = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ORG: '/org/:slug',
  ORG_MEMBERS: 'members',
  INVITE: '/invite/:token',
} as const;

export const orgPath = (slug: string) => `/org/${slug}`;

export const orgMembersPath = (slug: string) =>
  `${orgPath(slug)}/${ROUTER.ORG_MEMBERS}`;

export const invitePath = (token: string) => `/invite/${token}`;
