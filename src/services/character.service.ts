import { prisma } from '../lib/prisma';
import * as ollamaService from './ollama.service';
import { ChunkSearchResult } from '../types';

export async function getAll(userId: string) {
  return prisma.character.findMany({
    where: { userId },
    include: { gameSystem: { select: { name: true, slug: true } } },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getById(id: string, userId: string) {
  return prisma.character.findFirstOrThrow({
    where: { id, userId },
    include: { gameSystem: true },
  });
}

export async function create(userId: string, gameSystemId: string, name: string, data: Record<string, unknown>) {
  return prisma.character.create({
    data: { userId, gameSystemId, name, data },
    include: { gameSystem: { select: { name: true, slug: true } } },
  });
}

export async function update(id: string, userId: string, name: string, data: Record<string, unknown>) {
  return prisma.character.updateMany({
    where: { id, userId },
    data: { name, data },
  });
}

export async function remove(id: string, userId: string) {
  return prisma.character.deleteMany({ where: { id, userId } });
}

// Genera la plantilla de ficha usando los manuales subidos vía RAG
export async function generateTemplate(gameSystemId: string): Promise<Record<string, unknown>> {
  const query = 'creación de personaje atributos clases razas habilidades equipo trasfondo';
  const embedding = await ollamaService.embed(query);
  const vectorStr = `[${embedding.join(',')}]`;

  const chunks = await prisma.$queryRaw<ChunkSearchResult[]>`
    SELECT mc.id, mc.content, mc.page_number, mc.chunk_index,
           1 - (mc.embedding <=> ${vectorStr}::vector) AS similarity
    FROM manual_chunks mc
    JOIN manuals m ON mc.manual_id = m.id
    WHERE m.game_system_id = ${gameSystemId}
      AND mc.embedding IS NOT NULL
    ORDER BY mc.embedding <=> ${vectorStr}::vector
    LIMIT 12
  `;

  if (chunks.length === 0) {
    throw new Error('No hay manuales procesados para este sistema. Sube y procesa un PDF primero.');
  }

  const context = chunks.map((c) => c.content).join('\n\n---\n\n');

  const prompt = `Eres un asistente experto en juegos de rol. Basándote en los siguientes fragmentos de un manual:

${context}

Devuelve un JSON con la estructura de una ficha de personaje. El JSON debe tener exactamente este formato:
{
  "fields": [
    { "key": "nombre_campo", "label": "Etiqueta visible", "type": "text|number|select|textarea", "options": ["opción1","opción2"], "required": true }
  ]
}
Solo incluye el JSON, sin texto adicional.`;

  return ollamaService.generateJson<Record<string, unknown>>(prompt);
}
