import { Schema, model } from 'mongoose';
import { toJSON } from '../helpers/toJSON.js';

export interface Organization {
  name: string;
  slug: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const organizationSchema = new Schema<Organization>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 48,
      match: SLUG_REGEX,
    },

    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON }
);

organizationSchema.index({ slug: 1 }, { unique: true });

export const OrganizationModel = model<Organization>(
  'Organization',
  organizationSchema
);
