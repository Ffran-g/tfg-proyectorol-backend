import { Request, Response } from 'express';
import * as characterService from '../services/character.service';

export async function getAll(req: Request, res: Response): Promise<void> {
  try {
    const characters = await characterService.getAll(req.user!.userId);
    res.json({ success: true, data: characters });
  } catch {
    res.status(500).json({ success: false, error: 'Error al obtener personajes' });
  }
}

export async function getById(req: Request, res: Response): Promise<void> {
  try {
    const character = await characterService.getById(req.params.id, req.user!.userId);
    res.json({ success: true, data: character });
  } catch {
    res.status(404).json({ success: false, error: 'Personaje no encontrado' });
  }
}

export async function create(req: Request, res: Response): Promise<void> {
  try {
    const { gameSystemId, name, data } = req.body;
    if (!gameSystemId || !name) {
      res.status(400).json({ success: false, error: 'gameSystemId y nombre son obligatorios' });
      return;
    }
    const character = await characterService.create(req.user!.userId, gameSystemId, name, data ?? {});
    res.status(201).json({ success: true, data: character });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear personaje';
    res.status(400).json({ success: false, error: message });
  }
}

export async function update(req: Request, res: Response): Promise<void> {
  try {
    const { name, data } = req.body;
    await characterService.update(req.params.id, req.user!.userId, name, data);
    res.json({ success: true, message: 'Personaje actualizado' });
  } catch {
    res.status(500).json({ success: false, error: 'Error al actualizar personaje' });
  }
}

export async function remove(req: Request, res: Response): Promise<void> {
  try {
    await characterService.remove(req.params.id, req.user!.userId);
    res.json({ success: true, message: 'Personaje eliminado' });
  } catch {
    res.status(500).json({ success: false, error: 'Error al eliminar personaje' });
  }
}

export async function generateTemplate(req: Request, res: Response): Promise<void> {
  try {
    const { gameSystemId } = req.params;
    const template = await characterService.generateTemplate(gameSystemId);
    res.json({ success: true, data: template });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al generar plantilla';
    res.status(500).json({ success: false, error: message });
  }
}
