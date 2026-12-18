import type { Request, Response } from 'express';
import * as projectService from '../services/projectService.js';

class ProjectController {
  getAll = async (req: Request, res: Response) => {
    const { items, pagination } = await projectService.listProjects(
      req.tenant!,
      res.locals.query
    );

    res.status(200).json({
      code: 200,
      message: 'success',
      data: items,
      pagination,
    });
  };

  getById = async (req: Request, res: Response) => {
    const project = await projectService.findProjectOrFail(
      req.tenant!,
      req.params.projectId as string
    );

    res.status(200).json({ code: 200, message: 'success', data: project });
  };

  create = async (req: Request, res: Response) => {
    const project = await projectService.createProject(
      req.tenant!,
      req.user!.id,
      req.body
    );

    res.status(201).json({ code: 201, message: 'success', data: project });
  };

  update = async (req: Request, res: Response) => {
    const project = await projectService.updateProject(
      req.tenant!,
      req.params.projectId as string,
      req.body
    );

    res.status(200).json({ code: 200, message: 'success', data: project });
  };

  delete = async (req: Request, res: Response) => {
    await projectService.deleteProject(
      req.tenant!,
      req.params.projectId as string
    );

    res.status(204).send();
  };
}

export default new ProjectController();
