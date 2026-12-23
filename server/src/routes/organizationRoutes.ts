import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import invitationController from '../controllers/invitationController.js';
import organizationController from '../controllers/organizationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { isValidId } from '../middlewares/isValidId.js';
import { inviteLimiter } from '../middlewares/rateLimiters.js';
import { rolesMiddleware } from '../middlewares/rolesMiddleware.js';
import { tenantMiddleware } from '../middlewares/tenantMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import {
  createOrganizationSchema,
  transferOwnershipSchema,
  updateMemberRoleSchema,
  updateOrganizationSchema,
} from '../schemas/organizationSchemas.js';
import { createInvitationSchema } from '../schemas/invitationSchemas.js';
import projectRoutes from './projectRoutes.js';
import taskRoutes from './taskRoutes.js';

const organizationRoutes = Router();
const tenantRoutes = Router({ mergeParams: true });

organizationRoutes.use(authMiddleware);

organizationRoutes.post(
  '/',
  validateBody(createOrganizationSchema),
  organizationController.create
);

organizationRoutes.use('/:slug', tenantMiddleware, tenantRoutes);

tenantRoutes.get('/', organizationController.getOne);
tenantRoutes.patch(
  '/',
  rolesMiddleware(ROLES.ADMIN),
  validateBody(updateOrganizationSchema),
  organizationController.update
);
tenantRoutes.delete(
  '/',
  rolesMiddleware(ROLES.OWNER),
  organizationController.delete
);
tenantRoutes.post(
  '/transfer-ownership',
  rolesMiddleware(ROLES.OWNER),
  validateBody(transferOwnershipSchema),
  organizationController.transferOwnership
);
tenantRoutes.post('/switch', organizationController.switch);
tenantRoutes.post('/leave', organizationController.leave);

tenantRoutes.get('/members', organizationController.getMembers);
tenantRoutes.patch(
  '/members/:memberId',
  rolesMiddleware(ROLES.ADMIN),
  isValidId('memberId'),
  validateBody(updateMemberRoleSchema),
  organizationController.updateMemberRole
);
tenantRoutes.delete(
  '/members/:memberId',
  rolesMiddleware(ROLES.ADMIN),
  isValidId('memberId'),
  organizationController.removeMember
);

tenantRoutes.get(
  '/invitations',
  rolesMiddleware(ROLES.ADMIN),
  invitationController.getAll
);
tenantRoutes.post(
  '/invitations',
  inviteLimiter,
  rolesMiddleware(ROLES.ADMIN),
  validateBody(createInvitationSchema),
  invitationController.create
);
tenantRoutes.delete(
  '/invitations/:invitationId',
  rolesMiddleware(ROLES.ADMIN),
  isValidId('invitationId'),
  invitationController.revoke
);

tenantRoutes.use('/projects', projectRoutes);
tenantRoutes.use('/tasks', taskRoutes);

export default organizationRoutes;
