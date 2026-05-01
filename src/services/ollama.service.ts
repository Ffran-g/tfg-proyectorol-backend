import { env } from '../config/env';

interface OllamaEmbeddingResponse {
  embedding: number[];
}

interface OllamaGenerateResponse {
  response: string;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${env.ollamaUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Ollama error ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

export async function embed(text: string): Promise<number[]> {
  const data = await post<OllamaEmbeddingResponse>('/api/embeddings', {
    model: env.ollamaEmbedModel,
    prompt: text,
  });
  return data.embedding;
}

export async function generate(prompt: string): Promise<string> {
  const data = await post<OllamaGenerateResponse>('/api/generate', {
    model: env.ollamaGenerateModel,
    prompt,
    stream: false,
  });
  return data.response;
}

export async function generateJson<T>(prompt: string): Promise<T> {
  const data = await post<OllamaGenerateResponse>('/api/generate', {
    model: env.ollamaGenerateModel,
    prompt,
    stream: false,
    format: 'json',
  });
  return JSON.parse(data.response) as T;
}

export async function isAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${env.ollamaUrl}/api/tags`);
    return res.ok;
  } catch {
    return false;
  }
}
