import request from 'supertest';
import app from '../src/app.js';
import type { Role } from '../src/constants/roles.js';
import {
  MembershipModel,
  OrganizationModel,
  UserModel,
} from '../src/models/index.js';

export const api = request(app);

export const PASSWORD = 'Password123!';

let counter = 0;

export const registerOwner = async (organizationName = 'Test Org') => {
  counter += 1;
  const email = `owner${counter}@test.test`;

  const res = await api.post('/api/auth/register').send({
    name: 'Owner',
    email,
    password: PASSWORD,
    organizationName,
  });

  return {
    email,
    token: res.body.data.accessToken as string,
    slug: res.body.data.organization.slug as string,
    userId: res.body.data.user.id as string,
    cookies: res.get('Set-Cookie') ?? [],
  };
};

export const addMember = async (slug: string, role: Role) => {
  const user = await registerOwner(`Personal ${role} ${counter}`);
  const organization = await OrganizationModel.findOne({ slug });
  const membership = await MembershipModel.create({
    userId: user.userId,
    organizationId: organization!._id,
    role,
  });

  return { ...user, membershipId: membership.id as string };
};

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export const findUser = (email: string) => UserModel.findOne({ email });
