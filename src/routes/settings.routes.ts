import { Router } from 'express';
import * as settingsController from '../controllers/settings.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { Role } from '@prisma/client';

export const settingsRouter = Router();

settingsRouter.use(authMiddleware, requireRole(Role.ADMIN));

settingsRouter.get('/', settingsController.getAll);
settingsRouter.put('/', settingsController.update);
