import { Router } from 'express';
import * as characterController from '../controllers/character.controller';
import { authMiddleware } from '../middleware/auth.middleware';

export const characterRouter = Router();

characterRouter.use(authMiddleware);

characterRouter.get('/', characterController.getAll);
characterRouter.post('/', characterController.create);
characterRouter.get('/template/:gameSystemId', characterController.generateTemplate);
characterRouter.get('/:id', characterController.getById);
characterRouter.put('/:id', characterController.update);
characterRouter.delete('/:id', characterController.remove);
