import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Sistema de juego: D&D 5e
  const dnd = await prisma.gameSystem.upsert({
    where: { slug: 'dnd5e' },
    update: {},
    create: {
      name: 'Dungeons & Dragons 5ª Edición',
      slug: 'dnd5e',
      description: 'El juego de rol de fantasía más popular del mundo.',
    },
  });

  // Usuario admin por defecto
  const adminPassword = await bcrypt.hash('Admin1234!', 12);
  await prisma.user.upsert({
    where: { email: 'admin@tfgrol.local' },
    update: {},
    create: {
      email: 'admin@tfgrol.local',
      password: adminPassword,
      name: 'Administrador',
      role: Role.ADMIN,
    },
  });

  // Configuración por defecto
  await prisma.appSetting.upsert({
    where: { key: 'allow_user_uploads' },
    update: {},
    create: { key: 'allow_user_uploads', value: 'false' },
  });

  console.log('Seed completado. Sistema:', dnd.name);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
