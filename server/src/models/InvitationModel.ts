import { Schema, model, Types } from 'mongoose';
import {
  INVITATION_STATUS,
  INVITATION_STATUS_LIST,
  type InvitationStatus,
} from '../constants/invitations.js';
import { ROLES_LIST, type Role } from '../constants/roles.js';
import { toJSON } from '../helpers/toJSON.js';

export interface Invitation {
  organizationId: Types.ObjectId;
  email: string;
  role: Role;
  tokenHash: string;
  status: InvitationStatus;
  invitedBy: Types.ObjectId;
  acceptedBy: Types.ObjectId | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<Invitation>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    role: { type: String, enum: ROLES_LIST, required: true },
    tokenHash: { type: String, required: true, select: false },
    status: {
      type: String,
      enum: INVITATION_STATUS_LIST,
      default: INVITATION_STATUS.PENDING,
    },
    invitedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    acceptedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, toJSON }
);

invitationSchema.index({ tokenHash: 1 }, { unique: true });
invitationSchema.index(
  { organizationId: 1, email: 1 },
  {
    unique: true,
    partialFilterExpression: { status: INVITATION_STATUS.PENDING },
  }
);
invitationSchema.index({ organizationId: 1, status: 1, createdAt: -1 });

export const InvitationModel = model<Invitation>(
  'Invitation',
  invitationSchema
);
