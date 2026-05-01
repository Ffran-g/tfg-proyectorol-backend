import { prisma } from '../lib/prisma';

export async function getAll() {
  return prisma.appSetting.findMany();
}

export async function get(key: string) {
  return prisma.appSetting.findUnique({ where: { key } });
}

export async function set(key: string, value: string) {
  return prisma.appSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}
