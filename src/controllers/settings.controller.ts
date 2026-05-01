import { Request, Response } from 'express';
import * as settingsService from '../services/settings.service';

export async function getAll(_req: Request, res: Response): Promise<void> {
  try {
    const settings = await settingsService.getAll();
    res.json({ success: true, data: settings });
  } catch {
    res.status(500).json({ success: false, error: 'Error al obtener configuración' });
  }
}

export async function update(req: Request, res: Response): Promise<void> {
  try {
    const { key, value } = req.body;
    if (!key || value === undefined) {
      res.status(400).json({ success: false, error: 'key y value son obligatorios' });
      return;
    }
    const setting = await settingsService.set(key, String(value));
    res.json({ success: true, data: setting });
  } catch {
    res.status(500).json({ success: false, error: 'Error al actualizar configuración' });
  }
}
