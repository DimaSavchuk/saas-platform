import type { Request, Response } from 'express';
import * as taskService from '../services/taskService.js';

class TaskController {
  getAll = async (req: Request, res: Response) => {
    const { items, pagination } = await taskService.listTasks(
      req.tenant!,
      req.user!.id,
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
    const task = await taskService.getTask(
      req.tenant!,
      req.params.taskId as string
    );

    res.status(200).json({ code: 200, message: 'success', data: task });
  };

  create = async (req: Request, res: Response) => {
    const task = await taskService.createTask(
      req.tenant!,
      req.user!.id,
      req.body
    );

    res.status(201).json({ code: 201, message: 'success', data: task });
  };

  update = async (req: Request, res: Response) => {
    const task = await taskService.updateTask(
      req.tenant!,
      req.params.taskId as string,
      req.body
    );

    res.status(200).json({ code: 200, message: 'success', data: task });
  };

  delete = async (req: Request, res: Response) => {
    await taskService.deleteTask(req.tenant!, req.params.taskId as string);

    res.status(204).send();
  };
}

export default new TaskController();
