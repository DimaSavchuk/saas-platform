import type { SortOrder } from 'mongoose';
import { PROJECT_STATUS } from '../constants/projects.js';
import { HttpError } from '../helpers/HttpError.js';
import {
  buildPagination,
  escapeRegex,
  getPagination,
} from '../helpers/pagination.js';
import { MembershipModel, TaskModel } from '../models/index.js';
import type {
  CreateTaskBody,
  TasksQuery,
  UpdateTaskBody,
} from '../schemas/taskSchemas.js';
import { findProjectOrFail } from './projectService.js';

type Tenant = NonNullable<Express.Request['tenant']>;

const ensureAssigneeIsMember = async (
  tenant: Tenant,
  assigneeId?: string | null
) => {
  if (!assigneeId) {
    return;
  }

  const isMember = await MembershipModel.exists({
    organizationId: tenant.organizationId,
    userId: assigneeId,
  });

  if (!isMember) {
    throw new HttpError(400, 'Assignee is not a member of organization');
  }
};

const ensureProjectIsActive = async (tenant: Tenant, projectId: string) => {
  const project = await findProjectOrFail(tenant, projectId);

  if (project.status === PROJECT_STATUS.ARCHIVED) {
    throw new HttpError(409, 'Project is archived');
  }
};

export const listTasks = async (
  tenant: Tenant,
  userId: string,
  { page, limit, search, sort, assigneeId, ...filters }: TasksQuery
) => {
  const filter = {
    organizationId: tenant.organizationId,
    ...filters,
    ...(assigneeId
      ? { assigneeId: assigneeId === 'me' ? userId : assigneeId }
      : {}),
    ...(search
      ? { title: { $regex: escapeRegex(search), $options: 'i' } }
      : {}),
  };

  const sortField = sort.replace('-', '');
  const sortOrder: SortOrder = sort.startsWith('-') ? -1 : 1;

  const [items, total] = await Promise.all([
    TaskModel.find(filter)
      .sort({ [sortField]: sortOrder, _id: -1 })
      .skip(getPagination(page, limit).skip)
      .limit(limit)
      .populate('assigneeId', 'name email'),
    TaskModel.countDocuments(filter),
  ]);

  return { items, pagination: buildPagination(page, limit, total) };
};

export const getTask = async (tenant: Tenant, taskId: string) => {
  const task = await TaskModel.findOne({
    _id: taskId,
    organizationId: tenant.organizationId,
  }).populate('assigneeId', 'name email');

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  return task;
};

export const createTask = async (
  tenant: Tenant,
  userId: string,
  body: CreateTaskBody
) => {
  await ensureProjectIsActive(tenant, body.projectId);
  await ensureAssigneeIsMember(tenant, body.assigneeId);

  return TaskModel.create({
    ...body,
    organizationId: tenant.organizationId,
    createdBy: userId,
  });
};

export const updateTask = async (
  tenant: Tenant,
  taskId: string,
  body: UpdateTaskBody
) => {
  const task = await TaskModel.findOne({
    _id: taskId,
    organizationId: tenant.organizationId,
  });

  if (!task) {
    throw new HttpError(404, 'Task not found');
  }

  await ensureProjectIsActive(tenant, task.projectId.toString());
  await ensureAssigneeIsMember(tenant, body.assigneeId);

  task.set(body);
  await task.save();

  return task.populate('assigneeId', 'name email');
};

export const deleteTask = async (tenant: Tenant, taskId: string) => {
  const { deletedCount } = await TaskModel.deleteOne({
    _id: taskId,
    organizationId: tenant.organizationId,
  });

  if (!deletedCount) {
    throw new HttpError(404, 'Task not found');
  }
};
