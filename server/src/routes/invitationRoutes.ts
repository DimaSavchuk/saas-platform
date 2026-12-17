import { Router } from 'express';
import invitationController from '../controllers/invitationController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const invitationRoutes = Router();

invitationRoutes.get('/:token', invitationController.preview);
invitationRoutes.post(
  '/:token/accept',
  authMiddleware,
  invitationController.accept
);

export default invitationRoutes;
