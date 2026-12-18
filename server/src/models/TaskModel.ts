import { Schema, model, Types } from 'mongoose';
import {
  TASK_PRIORITY,
  TASK_PRIORITY_LIST,
  TASK_STATUS,
  TASK_STATUS_LIST,
  type TaskPriority,
  type TaskStatus,
} from '../constants/tasks.js';
import { toJSON } from '../helpers/toJSON.js';
import { tenantPlugin } from '../plugins/tenantPlugin.js';

export interface Task {
  organizationId: Types.ObjectId;
  projectId: Types.ObjectId;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: Types.ObjectId | null;
  dueDate: Date | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<Task>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    status: {
      type: String,
      enum: TASK_STATUS_LIST,
      default: TASK_STATUS.TODO,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITY_LIST,
      default: TASK_PRIORITY.MEDIUM,
    },
    assigneeId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    dueDate: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true, toJSON }
);

taskSchema.plugin(tenantPlugin);

taskSchema.index({ organizationId: 1, projectId: 1, status: 1, createdAt: -1 });
taskSchema.index({ organizationId: 1, assigneeId: 1, status: 1 });

export const TaskModel = model<Task>('Task', taskSchema);
