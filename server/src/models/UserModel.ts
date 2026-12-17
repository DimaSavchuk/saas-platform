import { Schema, model, Types } from 'mongoose';
import { toJSON } from '../helpers/toJSON.js';

export interface User {
  email: string;
  name: string;
  passwordHash: string;
  lastOrganizationId: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<User>(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },

    passwordHash: { type: String, required: true, select: false },
    lastOrganizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      default: null,
    },
  },
  { timestamps: true, toJSON }
);

userSchema.index({ email: 1 }, { unique: true });

export const UserModel = model<User>('User', userSchema);
