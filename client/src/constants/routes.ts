export const ROUTER = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ORG: '/org/:slug',
  INVITE: '/invite/:token',
} as const;

export const orgPath = (slug: string) => `/org/${slug}`;
