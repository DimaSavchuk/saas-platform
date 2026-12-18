import { ROLES, Role } from '../constants/roles.js';

export const SEED_PASSWORD = 'Password123!';

export const SEED_USERS = [
  { email: 'owner@acme.test', name: 'Olena Owner' },
  { email: 'admin@acme.test', name: 'Andrii Admin' },
  { email: 'member@acme.test', name: 'Maria Member' },
  { email: 'viewer@acme.test', name: 'Viktor Viewer' },
  { email: 'owner@globex.test', name: 'Hanna Globex' },
  { email: 'multi@test.test', name: 'Max Multi' },
];

export const SEED_ORGANIZATIONS = [
  { name: 'Acme Inc', slug: 'acme' },
  { name: 'Globex Corp', slug: 'globex' },
];

export const SEED_MEMBERSHIPS: { email: string; slug: string; role: Role }[] = [
  { email: 'owner@acme.test', slug: 'acme', role: ROLES.OWNER },
  { email: 'admin@acme.test', slug: 'acme', role: ROLES.ADMIN },
  { email: 'member@acme.test', slug: 'acme', role: ROLES.MEMBER },
  { email: 'viewer@acme.test', slug: 'acme', role: ROLES.VIEWER },
  { email: 'multi@test.test', slug: 'acme', role: ROLES.MEMBER },
  { email: 'owner@globex.test', slug: 'globex', role: ROLES.OWNER },
  { email: 'multi@test.test', slug: 'globex', role: ROLES.ADMIN },
];

export const SEED_PROJECTS = [
  {
    slug: 'acme',
    name: 'Website redesign',
    createdBy: 'owner@acme.test',
    tasks: [
      {
        title: 'Design new homepage',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        assignee: 'member@acme.test',
      },
      {
        title: 'Update brand colors',
        status: 'TODO',
        priority: 'MEDIUM',
        assignee: 'multi@test.test',
      },
      {
        title: 'Set up analytics',
        status: 'DONE',
        priority: 'LOW',
        assignee: null,
      },
    ],
  },
  {
    slug: 'acme',
    name: 'Mobile app',
    createdBy: 'admin@acme.test',
    tasks: [
      {
        title: 'Login screen',
        status: 'TODO',
        priority: 'HIGH',
        assignee: 'member@acme.test',
      },
      {
        title: 'Push notifications',
        status: 'TODO',
        priority: 'LOW',
        assignee: null,
      },
    ],
  },
  {
    slug: 'globex',
    name: 'Internal tools',
    createdBy: 'owner@globex.test',
    tasks: [
      {
        title: 'Globex secret task',
        status: 'TODO',
        priority: 'HIGH',
        assignee: 'owner@globex.test',
      },
    ],
  },
] as const;
