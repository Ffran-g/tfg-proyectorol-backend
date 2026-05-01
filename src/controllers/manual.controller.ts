import { Request, Response } from 'express';
import * as manualService from '../services/manual.service';
import { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';

export async function getAll(req: Request, res: Response): Promise<void> {
  try {
    const { gameSystemId } = req.query;
    const manuals = await manualService.getAll(gameSystemId as string | undefined);
    res.json({ success: true, data: manuals });
  } catch {
    res.status(500).json({ success: false, error: 'Error al obtener manuales' });
  }
}

export async function upload(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, error: 'No se ha subido ningún archivo' });
      return;
    }

    const { title, gameSystemId } = req.body;
    if (!title || !gameSystemId) {
      res.status(400).json({ success: false, error: 'Título y gameSystemId son obligatorios' });
      return;
    }

    // Acepta tanto el ID real como el slug del sistema de juego
    const gameSystem = await prisma.gameSystem.findFirst({
      where: { OR: [{ id: gameSystemId }, { slug: gameSystemId }] },
    });
    if (!gameSystem) {
      res.status(400).json({ success: false, error: 'Sistema de juego no encontrado' });
      return;
    }

    // Usuarios normales: comprobar si la subida está habilitada
    if (req.user!.role === Role.USER) {
      const canUpload = await manualService.canUserUpload(req.user!.userId);
      if (!canUpload) {
        res.status(403).json({ success: false, error: 'La subida de manuales por usuarios no está habilitada' });
        return;
      }
    }

    const manual = await manualService.create(
      title,
      req.file.originalname,
      req.file.path,
      gameSystem.id,
      req.user!.userId,
    );
    res.status(201).json({ success: true, data: manual });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al subir manual';
    res.status(400).json({ success: false, error: message });
  }
}

export async function processManual(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    // El procesado es asíncrono y puede tardar varios minutos
    res.json({ success: true, message: 'Procesado iniciado. Esto puede tardar varios minutos según el tamaño del PDF.' });
    // Ejecutar en background sin bloquear la respuesta
    manualService.process(id).catch((err) => {
      console.error(`Error procesando manual ${id}:`, err);
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al procesar manual';
    res.status(500).json({ success: false, error: message });
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  try {
    await manualService.remove(req.params.id);
    res.json({ success: true, message: 'Manual eliminado' });
  } catch {
    res.status(500).json({ success: false, error: 'Error al eliminar manual' });
  }
}
