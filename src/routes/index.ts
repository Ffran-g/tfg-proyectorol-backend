import { Router } from 'express';
import { authRouter } from './auth.routes';
import { characterRouter } from './character.routes';
import { manualRouter } from './manual.routes';
import { settingsRouter } from './settings.routes';

export const router = Router();

router.use('/auth', authRouter);
router.use('/characters', characterRouter);
router.use('/manuals', manualRouter);
router.use('/settings', settingsRouter);
