import { Schema, model, Types } from 'mongoose';
import { ROLES_LIST, Role } from '../constants/roles.js';
import { toJSON } from '../helpers/toJSON.js';

export interface Membership {
  userId: Types.ObjectId;
  organizationId: Types.ObjectId;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<Membership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    role: { type: String, enum: ROLES_LIST, required: true },
  },
  { timestamps: true, toJSON }
);

membershipSchema.index({ userId: 1, organizationId: 1 }, { unique: true });
membershipSchema.index({ organizationId: 1, role: 1 });

export const MembershipModel = model<Membership>(
  'Membership',
  membershipSchema
);
