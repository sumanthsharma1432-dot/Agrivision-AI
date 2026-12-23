import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { aiRouter } from './server/routes/ai.ts';

async function startServer() {
  dotenv.config({ path: '.env.local' });
  dotenv.config();
  const app = express();
  const PORT = Number(process.env.PORT || 3001);

  // Fail closed: only origins listed in CORS_ORIGIN (comma-separated) may call the API.
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : [];

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.options('*', cors({ origin: allowedOrigins, credentials: true }));

  // 12mb covers an 8 MB image after base64 encoding (~4/3 larger).
  app.use('/api/ai', express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'CareCrop AI API' });
  });

  app.use('/api/ai', aiRouter);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CareCrop] AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
