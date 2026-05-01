import 'dotenv/config';

function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Variable de entorno requerida: ${key}`);
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  port: parseInt(optional('PORT', '3000'), 10),
  nodeEnv: optional('NODE_ENV', 'development'),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: optional('JWT_EXPIRES_IN', '7d'),
  ollamaUrl: optional('OLLAMA_URL', 'http://localhost:11434'),
  ollamaEmbedModel: optional('OLLAMA_EMBED_MODEL', 'nomic-embed-text'),
  ollamaGenerateModel: optional('OLLAMA_GENERATE_MODEL', 'mistral:7b'),
  uploadDir: optional('UPLOAD_DIR', './uploads'),
} as const;
