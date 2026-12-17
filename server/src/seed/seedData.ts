import { ROLES, Role } from '../constants/roles.js';

export const SEED_PASSWORD = 'Password123!';

export const SEED_USERS = [
  { email: 'owner@acme.test', name: 'Olena Owner' },
  { email: 'admin@acme.test', name: 'Andrii Admin' },
  { email: 'member@acme.test', name: 'Maria Member' },
  { email: 'viewer@acme.test', name: 'Viktor Viewer' },
  { email: 'owner@globex.test', name: 'Hanna Globex' },
  // учасник двох організацій: для перевірки перемикання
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
