import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { ENV } from '../config/env.js';
import { ROLES } from '../constants/roles.js';
import { HttpError } from '../helpers/HttpError.js';
import {
  generateRefreshToken,
  hashToken,
  signAccessToken,
} from '../helpers/tokens.js';
import {
  MembershipModel,
  OrganizationModel,
  SessionModel,
  UserModel,
} from '../models/index.js';
import type { LoginBody, RegisterBody } from '../schemas/authSchemas.js';

const BCRYPT_ROUNDS = 10;
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);

interface ClientInfo {
  userAgent?: string | undefined;
  ip?: string | undefined;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

const generateUniqueSlug = async (name: string) => {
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

const createSession = async (userId: string, client: ClientInfo) => {
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(
    Date.now() + ENV.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  await SessionModel.create({
    userId,
    tokenHash: hashToken(refreshToken),
    expiresAt,
    userAgent: client.userAgent?.slice(0, 500) ?? null,
    ip: client.ip ?? null,
  });

  return {
    accessToken: signAccessToken(userId),
    refreshToken,
    refreshExpiresAt: expiresAt,
  };
};

export const register = async (body: RegisterBody, client: ClientInfo) => {
  const { name, email, password, organizationName } = body;

  if (await UserModel.exists({ email })) {
    throw new HttpError(409, 'Email in use');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const slug = await generateUniqueSlug(organizationName);

  const { user, organization } = await mongoose.connection.transaction(
    async session => {
      const [user] = await UserModel.create([{ name, email, passwordHash }], {
        session,
      });
      const [organization] = await OrganizationModel.create(
        [{ name: organizationName, slug }],
        { session }
      );

      if (!user || !organization) {
        throw new Error('Failed to create user or organization');
      }

      await MembershipModel.create(
        [
          {
            userId: user._id,
            organizationId: organization._id,
            role: ROLES.OWNER,
          },
        ],
        { session }
      );

      user.lastOrganizationId = organization._id;
      await user.save({ session });

      return { user, organization };
    }
  );

  const tokens = await createSession(user.id, client);

  return { user, organization, ...tokens };
};

export const login = async (
  { email, password }: LoginBody,
  client: ClientInfo
) => {
  const user = await UserModel.findOne({ email }).select('+passwordHash');

  const isValid = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_HASH
  );

  if (!user || !isValid) {
    throw new HttpError(401, 'Email or password is wrong');
  }

  const tokens = await createSession(user.id, client);

  return { user, ...tokens };
};

export const refresh = async (refreshToken: string, client: ClientInfo) => {
  const session = await SessionModel.findOneAndDelete({
    tokenHash: hashToken(refreshToken),
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    throw new HttpError(401, 'Not authorized');
  }

  return createSession(session.userId.toString(), client);
};

export const logout = async (refreshToken: string) => {
  await SessionModel.deleteOne({ tokenHash: hashToken(refreshToken) });
};

export const getCurrentUser = async (userId: string) => {
  const user = await UserModel.findById(userId);

  if (!user) {
    throw new HttpError(401, 'Not authorized');
  }

  const memberships = await MembershipModel.find({ userId })
    .populate<{
      organizationId: {
        _id: mongoose.Types.ObjectId;
        name: string;
        slug: string;
        deletedAt: Date | null;
      };
    }>('organizationId', 'name slug deletedAt')
    .lean();

  const organizations = memberships
    .filter(({ organizationId: org }) => org && !org.deletedAt)
    .map(({ organizationId: org, role }) => ({
      id: org._id.toString(),
      name: org.name,
      slug: org.slug,
      role,
    }));

  return { user, organizations };
};
