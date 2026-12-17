import crypto from 'node:crypto';
import { OrganizationModel } from '../models/index.js';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

export const generateUniqueSlug = async (name: string) => {
  const base = slugify(name);
  const suffix = () => crypto.randomBytes(3).toString('hex');

  if (base.length < 3) {
    return `org-${suffix()}`;
  }
  if (!(await OrganizationModel.exists({ slug: base }))) {
    return base;
  }
  return `${base}-${suffix()}`;
};
