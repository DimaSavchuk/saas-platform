import mongoose, { Types } from 'mongoose';
import { ROLES, type Role } from '../constants/roles.js';
import { canManage } from '../helpers/canManage.js';
import { HttpError } from '../helpers/HttpError.js';
import { generateUniqueSlug } from '../helpers/slug.js';
import { INVITATION_STATUS } from '../constants/invitations.js';
import {
  InvitationModel,
  MembershipModel,
  OrganizationModel,
  UserModel,
} from '../models/index.js';
import type { UpdateOrganizationBody } from '../schemas/organizationSchemas.js';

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
    .sort({ createdAt: 1, _id: 1 })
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

export const updateOrganization = async (
  tenant: Tenant,
  body: UpdateOrganizationBody
) => {
  try {
    const organization = await OrganizationModel.findOneAndUpdate(
      { _id: tenant.organizationId, deletedAt: null },
      body,
      { new: true, runValidators: true }
    );

    if (!organization) {
      throw new HttpError(404, 'Organization not found');
    }
    return { organization, role: tenant.role };
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) {
      throw new HttpError(409, 'Slug is already taken');
    }
    throw error;
  }
};

export const transferOwnership = async (tenant: Tenant, memberId: string) => {
  if (tenant.membershipId.equals(memberId)) {
    throw new HttpError(400, 'You are already the owner');
  }

  await mongoose.connection.transaction(async session => {
    await lockOrganization(tenant.organizationId, session);

    const member = await MembershipModel.findOneAndUpdate(
      { _id: memberId, organizationId: tenant.organizationId },
      { role: ROLES.OWNER },
      { session, new: true }
    );

    if (!member) {
      throw new HttpError(404, 'Member not found');
    }

    await MembershipModel.updateOne(
      { _id: tenant.membershipId, organizationId: tenant.organizationId },
      { role: ROLES.ADMIN },
      { session }
    );
  });
};

export const deleteOrganization = async (tenant: Tenant) => {
  await mongoose.connection.transaction(async session => {
    await OrganizationModel.updateOne(
      { _id: tenant.organizationId },
      { deletedAt: new Date() },
      { session }
    );
    await InvitationModel.updateMany(
      {
        organizationId: tenant.organizationId,
        status: INVITATION_STATUS.PENDING,
      },
      { status: INVITATION_STATUS.REVOKED },
      { session }
    );
    await UserModel.updateMany(
      { lastOrganizationId: tenant.organizationId },
      { lastOrganizationId: null },
      { session }
    );
  });
};
