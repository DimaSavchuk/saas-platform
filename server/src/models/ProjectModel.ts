import { Schema, model, Types } from 'mongoose';
import {
  PROJECT_STATUS,
  PROJECT_STATUS_LIST,
  type ProjectStatus,
} from '../constants/projects.js';
import { toJSON } from '../helpers/toJSON.js';
import { tenantPlugin } from '../plugins/tenantPlugin.js';

export interface Project {
  organizationId: Types.ObjectId;
  name: string;
  description: string;
  status: ProjectStatus;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<Project>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: {
      type: String,
      enum: PROJECT_STATUS_LIST,
      default: PROJECT_STATUS.ACTIVE,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true, toJSON }
);

projectSchema.plugin(tenantPlugin);

projectSchema.index({ organizationId: 1, name: 1 }, { unique: true });
projectSchema.index({ organizationId: 1, status: 1, createdAt: -1 });

export const ProjectModel = model<Project>('Project', projectSchema);
