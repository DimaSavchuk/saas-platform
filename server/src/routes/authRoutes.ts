import { Router } from 'express';
import authController from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { authLimiter, refreshLimiter } from '../middlewares/rateLimiters.js';
import { validateBody } from '../middlewares/validateBody.js';
import { loginSchema, registerSchema } from '../schemas/authSchemas.js';

const authRoutes = Router();

authRoutes.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  authController.register
);
authRoutes.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  authController.login
);
authRoutes.post('/refresh', refreshLimiter, authController.refresh);
authRoutes.post('/logout', authController.logout);
authRoutes.get('/current', authMiddleware, authController.current);

export default authRoutes;
