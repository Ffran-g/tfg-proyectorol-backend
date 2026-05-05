import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const gameSystemsRouter = Router();

gameSystemsRouter.get('/', async (_req, res) => {
  try {
    const systems = await prisma.gameSystem.findMany({
      select: { id: true, name: true, slug: true, description: true },
      orderBy: { name: 'asc' },
    });
    res.json({ success: true, data: systems });
  } catch {
    res.status(500).json({ success: false, error: 'Error al obtener sistemas de juego' });
  }
});
