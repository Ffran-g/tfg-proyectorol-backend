import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { env } from '../config/env';
import { JwtPayload } from '../types';

export async function register(email: string, password: string, name: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error('El email ya está registrado');

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, password: hashed, name },
    select: { id: true, email: true, name: true, role: true, language: true },
  });
  return user;
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('Credenciales incorrectas');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Credenciales incorrectas');

  const payload: JwtPayload = { userId: user.id, role: user.role };
  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] });

  return {
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role, language: user.language },
  };
}

export async function getProfile(userId: string) {
  return prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, language: true, createdAt: true },
  });
}

export async function updateLanguage(userId: string, language: 'ES' | 'EN') {
  return prisma.user.update({
    where: { id: userId },
    data: { language },
    select: { id: true, language: true },
  });
}
