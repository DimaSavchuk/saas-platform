import mongoose, { Types } from 'mongoose';
import { ROLES, ROLE_LEVEL, type Role } from '../constants/roles.js';
import { HttpError } from '../helpers/HttpError.js';
import { generateUniqueSlug } from '../helpers/slug.js';
import {
  MembershipModel,
  OrganizationModel,
  UserModel,
} from '../models/index.js';

type Tenant = NonNullable<Express.Request['tenant']>;

const lockOrganization = (
  organizationId: Types.ObjectId,
  session: mongoose.ClientSession
) =>
  OrganizationModel.updateOne(
    { _id: organizationId },
    { $currentDate: { updatedAt: true } },
    { session }
  );

const canManage = (actorRole: Role, targetRole: Role, newRole?: Role) => {
  if (actorRole === ROLES.OWNER) {
    return true;
  }

  const actorLevel = ROLE_LEVEL[actorRole];

  return (
    ROLE_LEVEL[targetRole] < actorLevel &&
    (!newRole || ROLE_LEVEL[newRole] < actorLevel)
  );
};

export const createOrganization = async (userId: string, name: string) => {
  const slug = await generateUniqueSlug(name);

  return mongoose.connection.transaction(async session => {
    const [organization] = await OrganizationModel.create([{ name, slug }], {
      session,
    });

    if (!organization) {
      throw new Error('Failed to create organization');
    }

    await MembershipModel.create(
      [{ userId, organizationId: organization._id, role: ROLES.OWNER }],
      { session }
    );
    await UserModel.updateOne(
      { _id: userId },
      { lastOrganizationId: organization._id },
      { session }
    );

    return organization;
  });
};

export const getOrganization = async (tenant: Tenant) => {
  const organization = await OrganizationModel.findById(tenant.organizationId);

  if (!organization) {
    throw new HttpError(404, 'Organization not found');
  }

  return { organization, role: tenant.role };
};

export const switchOrganization = async (userId: string, tenant: Tenant) => {
  await UserModel.updateOne(
    { _id: userId },
    { lastOrganizationId: tenant.organizationId }
  );

  return getOrganization(tenant);
};

export const listMembers = async (tenant: Tenant) => {
  const memberships = await MembershipModel.find({
    organizationId: tenant.organizationId,
  })
    .populate<{
      userId: { _id: Types.ObjectId; name: string; email: string } | null;
    }>('userId', 'name email')
    .sort({ createdAt: 1 })
    .lean();

  return memberships
    .filter(({ userId: user }) => user)
    .map(({ _id, userId: user, role, createdAt }) => ({
      id: _id.toString(),
      userId: user!._id.toString(),
      name: user!.name,
      email: user!.email,
      role,
      joinedAt: createdAt,
    }));
};

export const updateMemberRole = async (
  tenant: Tenant,
  memberId: string,
  newRole: Role
) => {
  if (tenant.membershipId.equals(memberId)) {
    throw new HttpError(400, 'You cannot change your own role');
  }

  return mongoose.connection.transaction(async session => {
    await lockOrganization(tenant.organizationId, session);

    const member = await MembershipModel.findOne({
      _id: memberId,
      organizationId: tenant.organizationId,
    }).session(session);

    if (!member) {
      throw new HttpError(404, 'Member not found');
    }

    if (!canManage(tenant.role, member.role, newRole)) {
      throw new HttpError(403, 'Forbidden');
    }

    member.role = newRole;
    await member.save({ session });

    return member;
  });
};

export const removeMember = async (tenant: Tenant, memberId: string) => {
  if (tenant.membershipId.equals(memberId)) {
    throw new HttpError(400, 'Use leave endpoint to leave organization');
  }

  await mongoose.connection.transaction(async session => {
    await lockOrganization(tenant.organizationId, session);

    const member = await MembershipModel.findOne({
      _id: memberId,
      organizationId: tenant.organizationId,
    }).session(session);

    if (!member) {
      throw new HttpError(404, 'Member not found');
    }

    if (!canManage(tenant.role, member.role)) {
      throw new HttpError(403, 'Forbidden');
    }

    await member.deleteOne({ session });
  });
};

export const leaveOrganization = async (tenant: Tenant) => {
  await mongoose.connection.transaction(async session => {
    await lockOrganization(tenant.organizationId, session);

    if (tenant.role === ROLES.OWNER) {
      const ownersCount = await MembershipModel.countDocuments({
        organizationId: tenant.organizationId,
        role: ROLES.OWNER,
      }).session(session);

      if (ownersCount <= 1) {
        throw new HttpError(409, 'Last owner cannot leave organization');
      }
    }

    await MembershipModel.deleteOne(
      { _id: tenant.membershipId, organizationId: tenant.organizationId },
      { session }
    );
  });
};
