import mongoose from 'mongoose';
import { HttpError } from '../helpers/HttpError.js';
import {
  buildPagination,
  escapeRegex,
  getPagination,
} from '../helpers/pagination.js';
import { ProjectModel, TaskModel } from '../models/index.js';
import type {
  CreateProjectBody,
  ProjectsQuery,
  UpdateProjectBody,
} from '../schemas/projectSchemas.js';

type Tenant = NonNullable<Express.Request['tenant']>;

const isDuplicateError = (error: unknown) =>
  (error as { code?: number })?.code === 11000;

export const findProjectOrFail = async (tenant: Tenant, projectId: string) => {
  const project = await ProjectModel.findOne({
    _id: projectId,
    organizationId: tenant.organizationId,
  });

  if (!project) {
    throw new HttpError(404, 'Project not found');
  }
  return project;
};

export const listProjects = async (
  tenant: Tenant,
  { page, limit, search, status }: ProjectsQuery
) => {
  const filter = {
    organizationId: tenant.organizationId,
    ...(status ? { status } : {}),
    ...(search ? { name: { $regex: escapeRegex(search), $options: 'i' } } : {}),
  };

  const [items, total] = await Promise.all([
    ProjectModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(getPagination(page, limit).skip)
      .limit(limit),
    ProjectModel.countDocuments(filter),
  ]);

  return { items, pagination: buildPagination(page, limit, total) };
};

export const createProject = async (
  tenant: Tenant,
  userId: string,
  body: CreateProjectBody
) => {
  try {
    return await ProjectModel.create({
      ...body,
      organizationId: tenant.organizationId,
      createdBy: userId,
    });
  } catch (error) {
    if (isDuplicateError(error)) {
      throw new HttpError(409, 'Project with this name already exists');
    }
    throw error;
  }
};

export const updateProject = async (
  tenant: Tenant,
  projectId: string,
  body: UpdateProjectBody
) => {
  try {
    const project = await ProjectModel.findOneAndUpdate(
      { _id: projectId, organizationId: tenant.organizationId },
      body,
      { new: true, runValidators: true }
    );

    if (!project) {
      throw new HttpError(404, 'Project not found');
    }
    return project;
  } catch (error) {
    if (isDuplicateError(error)) {
      throw new HttpError(409, 'Project with this name already exists');
    }
    throw error;
  }
};

export const deleteProject = async (tenant: Tenant, projectId: string) => {
  await mongoose.connection.transaction(async session => {
    const { deletedCount } = await ProjectModel.deleteOne(
      { _id: projectId, organizationId: tenant.organizationId },
      { session }
    );

    if (!deletedCount) {
      throw new HttpError(404, 'Project not found');
    }

    await TaskModel.deleteMany(
      { projectId, organizationId: tenant.organizationId },
      { session }
    );
  });
};
