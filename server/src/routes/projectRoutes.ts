import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import projectController from '../controllers/projectController.js';
import { isValidId } from '../middlewares/isValidId.js';
import { rolesMiddleware } from '../middlewares/rolesMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { validateQuery } from '../middlewares/validateQuery.js';
import {
  createProjectSchema,
  projectsQuerySchema,
  updateProjectSchema,
} from '../schemas/projectSchemas.js';

const projectRoutes = Router({ mergeParams: true });

projectRoutes.get(
  '/',
  validateQuery(projectsQuerySchema),
  projectController.getAll
);
projectRoutes.get(
  '/:projectId',
  isValidId('projectId'),
  projectController.getById
);
projectRoutes.post(
  '/',
  rolesMiddleware(ROLES.ADMIN),
  validateBody(createProjectSchema),
  projectController.create
);
projectRoutes.patch(
  '/:projectId',
  rolesMiddleware(ROLES.ADMIN),
  isValidId('projectId'),
  validateBody(updateProjectSchema),
  projectController.update
);
projectRoutes.delete(
  '/:projectId',
  rolesMiddleware(ROLES.ADMIN),
  isValidId('projectId'),
  projectController.delete
);

export default projectRoutes;
