import fs from 'fs';
import pdfParse from 'pdf-parse';

export interface PdfChunk {
  content: string;
  pageNumber: number;
  chunkIndex: number;
}

export async function extractText(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text;
}

export async function extractChunks(filePath: string, chunkSize = 400, overlap = 50): Promise<PdfChunk[]> {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);

  const chunks: PdfChunk[] = [];

  // Dividir el texto del PDF página a página para mantener contexto
  // pdf-parse no siempre separa páginas, así que dividimos por palabras
  const words = data.text.split(/\s+/).filter(Boolean);
  let chunkIndex = 0;
  let i = 0;

  while (i < words.length) {
    const slice = words.slice(i, i + chunkSize);
    chunks.push({
      content: slice.join(' '),
      pageNumber: estimatePage(i, words.length, data.numpages),
      chunkIndex: chunkIndex++,
    });
    i += chunkSize - overlap;
  }

  return chunks;
}

function estimatePage(wordIndex: number, totalWords: number, totalPages: number): number {
  if (totalPages <= 1) return 1;
  return Math.ceil((wordIndex / totalWords) * totalPages);
}
