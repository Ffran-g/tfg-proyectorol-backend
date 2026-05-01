import { Router } from 'express';
import * as manualController from '../controllers/manual.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { uploadPdf } from '../middleware/upload.middleware';
import { Role } from '@prisma/client';

export const manualRouter = Router();

manualRouter.use(authMiddleware);

manualRouter.get('/', manualController.getAll);

// Subida: admins siempre pueden; users según el flag allow_user_uploads (la lógica está en el controller)
manualRouter.post('/', uploadPdf, manualController.upload);

// Procesar y eliminar: solo admins
manualRouter.post('/:id/process', requireRole(Role.ADMIN), manualController.processManual);
manualRouter.delete('/:id', requireRole(Role.ADMIN), manualController.remove);
