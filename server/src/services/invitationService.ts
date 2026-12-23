import mongoose from 'mongoose';
import { ENV } from '../config/env.js';
import { INVITATION_STATUS } from '../constants/invitations.js';
import { canManage } from '../helpers/canManage.js';
import { HttpError } from '../helpers/HttpError.js';
import { generateInviteToken, hashToken } from '../helpers/tokens.js';
import {
  InvitationModel,
  MembershipModel,
  OrganizationModel,
  UserModel,
} from '../models/index.js';
import type { CreateInvitationBody } from '../schemas/invitationSchemas.js';
import { sendInvitationEmail } from './emailService.js';

type Tenant = NonNullable<Express.Request['tenant']>;

const expireOutdated = (filter: Record<string, unknown>) =>
  InvitationModel.updateMany(
    {
      ...filter,
      status: INVITATION_STATUS.PENDING,
      expiresAt: { $lte: new Date() },
    },
    { status: INVITATION_STATUS.EXPIRED }
  );

const findActiveByToken = (token: string) =>
  InvitationModel.findOne({
    tokenHash: hashToken(token),
    status: INVITATION_STATUS.PENDING,
    expiresAt: { $gt: new Date() },
  });

export const createInvitation = async (
  tenant: Tenant,
  userId: string,
  { email, role }: CreateInvitationBody
) => {
  if (!canManage(tenant.role, role, role)) {
    throw new HttpError(403, 'Forbidden');
  }

  const invitedUser = await UserModel.findOne({ email }).select('_id').lean();

  if (
    invitedUser &&
    (await MembershipModel.exists({
      organizationId: tenant.organizationId,
      userId: invitedUser._id,
    }))
  ) {
    throw new HttpError(409, 'User is already a member');
  }

  await expireOutdated({ organizationId: tenant.organizationId, email });

  if (
    await InvitationModel.exists({
      organizationId: tenant.organizationId,
      email,
      status: INVITATION_STATUS.PENDING,
    })
  ) {
    throw new HttpError(409, 'Invitation already sent');
  }

  const token = generateInviteToken();
  const invitation = await InvitationModel.create({
    organizationId: tenant.organizationId,
    email,
    role,
    tokenHash: hashToken(token),
    invitedBy: userId,
    expiresAt: new Date(Date.now() + ENV.INVITE_TTL_DAYS * 24 * 60 * 60 * 1000),
  });

  const inviteUrl = `${ENV.CLIENT_URL}/invite/${token}`;
  const [organization, inviter] = await Promise.all([
    OrganizationModel.findById(tenant.organizationId).select('name').lean(),
    UserModel.findById(userId).select('name').lean(),
  ]);
  const emailSent = await sendInvitationEmail({
    to: email,
    organizationName: organization?.name ?? '',
    inviterName: inviter?.name ?? '',
    inviteUrl,
    expiresAt: invitation.expiresAt,
  });

  return { invitation, inviteUrl, token, emailSent };
};

export const listInvitations = async (tenant: Tenant) => {
  await expireOutdated({ organizationId: tenant.organizationId });

  return InvitationModel.find({
    organizationId: tenant.organizationId,
    status: INVITATION_STATUS.PENDING,
  })
    .populate('invitedBy', 'name email')
    .sort({ createdAt: -1 });
};

export const revokeInvitation = async (
  tenant: Tenant,
  invitationId: string
) => {
  const invitation = await InvitationModel.findOne({
    _id: invitationId,
    organizationId: tenant.organizationId,
    status: INVITATION_STATUS.PENDING,
  });

  if (!invitation) {
    throw new HttpError(404, 'Invitation not found');
  }

  if (!canManage(tenant.role, invitation.role)) {
    throw new HttpError(403, 'Forbidden');
  }

  invitation.status = INVITATION_STATUS.REVOKED;
  await invitation.save();
};

export const getInvitationPreview = async (token: string) => {
  const invitation = await findActiveByToken(token).populate<{
    organizationId: { name: string; slug: string; deletedAt: Date | null };
  }>('organizationId', 'name slug deletedAt');

  if (!invitation || invitation.organizationId?.deletedAt !== null) {
    throw new HttpError(404, 'Invitation not found or expired');
  }

  return {
    organization: {
      name: invitation.organizationId.name,
      slug: invitation.organizationId.slug,
    },
    email: invitation.email,
    role: invitation.role,
    expiresAt: invitation.expiresAt,
  };
};

export const acceptInvitation = async (token: string, userId: string) => {
  const user = await UserModel.findById(userId).select('email').lean();

  if (!user) {
    throw new HttpError(401, 'Not authorized');
  }

  return mongoose.connection.transaction(async session => {
    const invitation = await InvitationModel.findOneAndUpdate(
      {
        tokenHash: hashToken(token),
        status: INVITATION_STATUS.PENDING,
        expiresAt: { $gt: new Date() },
      },
      { status: INVITATION_STATUS.ACCEPTED, acceptedBy: user._id },
      { session, new: true }
    );

    if (!invitation) {
      throw new HttpError(404, 'Invitation not found or expired');
    }

    if (invitation.email !== user.email) {
      throw new HttpError(403, 'Invitation was sent to another email');
    }

    const organization = await OrganizationModel.findOne({
      _id: invitation.organizationId,
      deletedAt: null,
    }).session(session);

    if (!organization) {
      throw new HttpError(404, 'Invitation not found or expired');
    }

    if (
      await MembershipModel.exists({
        organizationId: organization._id,
        userId: user._id,
      }).session(session)
    ) {
      throw new HttpError(409, 'You are already a member');
    }

    await MembershipModel.create(
      [
        {
          organizationId: organization._id,
          userId: user._id,
          role: invitation.role,
        },
      ],
      { session }
    );
    await UserModel.updateOne(
      { _id: user._id },
      { lastOrganizationId: organization._id },
      { session }
    );

    return { organization, role: invitation.role };
  });
};
