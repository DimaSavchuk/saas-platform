import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import taskController from '../controllers/taskController.js';
import { isValidId } from '../middlewares/isValidId.js';
import { rolesMiddleware } from '../middlewares/rolesMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { validateQuery } from '../middlewares/validateQuery.js';
import {
  createTaskSchema,
  tasksQuerySchema,
  updateTaskSchema,
} from '../schemas/taskSchemas.js';

const taskRoutes = Router({ mergeParams: true });

taskRoutes.get('/', validateQuery(tasksQuerySchema), taskController.getAll);
taskRoutes.get('/:taskId', isValidId('taskId'), taskController.getById);
taskRoutes.post(
  '/',
  rolesMiddleware(ROLES.MEMBER),
  validateBody(createTaskSchema),
  taskController.create
);
taskRoutes.patch(
  '/:taskId',
  rolesMiddleware(ROLES.MEMBER),
  isValidId('taskId'),
  validateBody(updateTaskSchema),
  taskController.update
);
taskRoutes.delete(
  '/:taskId',
  rolesMiddleware(ROLES.MEMBER),
  isValidId('taskId'),
  taskController.delete
);

export default taskRoutes;
