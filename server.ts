import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { authMiddleware } from './server/middleware/auth.ts';
import { aiRouter } from './server/routes/ai.ts';
import { auditRouter } from './server/routes/audit.ts';
import { cropsRouter } from './server/routes/crops.ts';
import { diseasesRouter } from './server/routes/diseases.ts';
import { fieldsRouter } from './server/routes/fields.ts';
import { scansRouter } from './server/routes/scans.ts';
import { schemaRouter } from './server/routes/schema.ts';
import { treatmentsRouter } from './server/routes/treatments.ts';
import { usersRouter } from './server/routes/users.ts';
import { weatherRouter } from './server/routes/weather.ts';
import { agentRouter } from './server/routes/agent.ts';
import { docsRouter } from './server/routes/docs.ts';

async function startServer() {
  dotenv.config({ path: '.env.local' });
  dotenv.config();
  const app = express();
  const PORT = Number(process.env.PORT || 3001);

  // 1. Cross-Origin Resource Sharing (CORS) for external frontend integration
  // Fail closed: if CORS_ORIGIN is not configured, no browser origin is allowed.
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : [];

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'Accept',
        'Origin',
        'X-Requested-With'
      ],
      exposedHeaders: ['Content-Range', 'X-Total-Count']
    })
  );
  app.options('*', cors({ origin: allowedOrigins, credentials: true }));

  // 2. Body parsers: 12mb covers an 8 MB image after base64 encoding (~4/3 larger);
  // everything else (JSON chat/field payloads) stays small.
  app.use('/api/ai/analyze-image', express.json({ limit: '12mb' }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // 3. Health & API Documentation Endpoints
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'AgriVision AI Backend Data Architecture',
      mode: process.env.STANDALONE_BACKEND === 'true' ? 'standalone_backend' : 'fullstack_service',
      cors_enabled: true,
      timestamp: new Date().toISOString()
    });
  });

  // OpenAPI Specification & Developer Docs
  app.use('/api/docs', docsRouter);
  app.get('/api/openapi.json', (req, res) => {
    res.redirect('/api/docs/openapi.json');
  });

  // 4. Public Catalog, Knowledge Base & Schema
  app.use('/api/schema', authMiddleware, schemaRouter);
  app.use('/api/audit', authMiddleware, auditRouter);
  app.use('/api/crops', cropsRouter);
  app.use('/api/diseases', diseasesRouter);
  app.use('/api/treatments', treatmentsRouter);
  app.use('/api/ai', aiRouter);

  // 5. User management
  app.use('/api/users', authMiddleware, usersRouter);

  // 6. Strictly user-scoped resource routes
  // "Users must only access their own fields and scans"
  app.use('/api/fields', authMiddleware, fieldsRouter);
  app.use('/api/scans', authMiddleware, scansRouter);
  app.use('/api/weather', authMiddleware, weatherRouter);
  app.use('/api/agent', authMiddleware, agentRouter);

  // The React app runs on port 5173 in development. This process keeps the
  // Gemini key on the server and exposes only the private API on port 3000.
  app.get('/', (_req, res) => {
    res.json({ status: 'ok', service: 'CareCrop AI API', health: '/api/health' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AgriVision AI] Standalone backend service running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
