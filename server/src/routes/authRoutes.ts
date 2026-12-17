import { Router } from 'express';
import authController from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validateBody } from '../middlewares/validateBody.js';
import { loginSchema, registerSchema } from '../schemas/authSchemas.js';

const authRoutes = Router();

authRoutes.post(
  '/register',
  validateBody(registerSchema),
  authController.register
);
authRoutes.post('/login', validateBody(loginSchema), authController.login);
authRoutes.post('/refresh', authController.refresh);
authRoutes.post('/logout', authController.logout);
authRoutes.get('/current', authMiddleware, authController.current);

export default authRoutes;
