export const ROUTER = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ORG: '/org/:slug',
  ORG_PROJECTS: 'projects',
  ORG_PROJECT: 'projects/:projectId',
  ORG_TASKS: 'tasks',
  ORG_MEMBERS: 'members',
  INVITE: '/invite/:token',
} as const;

export const orgPath = (slug: string) => `/org/${slug}`;

export const orgMembersPath = (slug: string) =>
  `${orgPath(slug)}/${ROUTER.ORG_MEMBERS}`;

export const invitePath = (token: string) => `/invite/${token}`;

export const orgProjectsPath = (slug: string) =>
  `${orgPath(slug)}/${ROUTER.ORG_PROJECTS}`;

export const orgProjectPath = (slug: string, projectId: string) =>
  `${orgProjectsPath(slug)}/${projectId}`;

export const orgTasksPath = (slug: string) =>
  `${orgPath(slug)}/${ROUTER.ORG_TASKS}`;
