import { Request, Response } from 'express';
import * as authService from '../services/auth.service';

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ success: false, error: 'Email, contraseña y nombre son obligatorios' });
      return;
    }
    const user = await authService.register(email, password, name);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al registrar';
    res.status(400).json({ success: false, error: message });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, error: 'Email y contraseña son obligatorios' });
      return;
    }
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al iniciar sesión';
    res.status(401).json({ success: false, error: message });
  }
}

export async function profile(req: Request, res: Response): Promise<void> {
  try {
    const user = await authService.getProfile(req.user!.userId);
    res.json({ success: true, data: user });
  } catch {
    res.status(404).json({ success: false, error: 'Usuario no encontrado' });
  }
}

export async function updateLanguage(req: Request, res: Response): Promise<void> {
  try {
    const { language } = req.body;
    if (!['ES', 'EN'].includes(language)) {
      res.status(400).json({ success: false, error: 'Idioma no válido. Usa ES o EN.' });
      return;
    }
    const result = await authService.updateLanguage(req.user!.userId, language);
    res.json({ success: true, data: result });
  } catch {
    res.status(500).json({ success: false, error: 'Error al actualizar idioma' });
  }
}
