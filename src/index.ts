import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './config/env';
import { router } from './routes';

const app = express();

app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL
    : ['http://localhost:5173', 'http://frontend:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Archivos subidos públicamente accesibles
app.use('/uploads', express.static(path.resolve(env.uploadDir)));

app.use('/api', router);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(env.port, () => {
  console.log(`Servidor iniciado en http://localhost:${env.port}`);
  console.log(`Entorno: ${env.nodeEnv}`);
});
