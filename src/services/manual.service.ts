import { prisma } from '../lib/prisma';
import * as pdfService from './pdf.service';
import * as ollamaService from './ollama.service';

export async function getAll(gameSystemId?: string) {
  return prisma.manual.findMany({
    where: gameSystemId ? { gameSystemId } : undefined,
    include: { gameSystem: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function create(
  title: string,
  filename: string,
  filePath: string,
  gameSystemId: string,
  uploadedById: string,
) {
  return prisma.manual.create({
    data: { title, filename, filePath, gameSystemId, uploadedById },
  });
}

export async function remove(id: string) {
  return prisma.manual.delete({ where: { id } });
}

// Procesa el PDF: extrae texto, crea chunks y genera embeddings con Ollama
export async function process(manualId: string): Promise<void> {
  const manual = await prisma.manual.findUniqueOrThrow({ where: { id: manualId } });

  if (manual.processedAt) {
    throw new Error('Este manual ya ha sido procesado');
  }

  // Eliminar chunks previos (por si se reprocesa)
  await prisma.manualChunk.deleteMany({ where: { manualId } });

  const chunks = await pdfService.extractChunks(manual.filePath);
  console.log(`[Manual ${manualId}] ${chunks.length} chunks extraídos`);

  for (const chunk of chunks) {
    // Crear el chunk sin embedding
    const created = await prisma.manualChunk.create({
      data: {
        manualId,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
      },
    });

    // Generar embedding y actualizar con SQL crudo
    const embedding = await ollamaService.embed(chunk.content);
    const vectorStr = `[${embedding.join(',')}]`;

    await prisma.$executeRaw`
      UPDATE manual_chunks
      SET embedding = ${vectorStr}::vector
      WHERE id = ${created.id}
    `;
  }

  await prisma.manual.update({
    where: { id: manualId },
    data: { processedAt: new Date() },
  });

  console.log(`[Manual ${manualId}] Procesado correctamente`);
}

export async function canUserUpload(userId: string): Promise<boolean> {
  const setting = await prisma.appSetting.findUnique({
    where: { key: 'allow_user_uploads' },
  });
  // Si la opción es true, todos los usuarios autenticados pueden subir
  return setting?.value === 'true';
}
