import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import yaml from 'yamljs';
import { RawBodyRequest } from './middlewares/webhookAuth';
import apiRoutes from './routes';
import { AppError } from './utils/errors';
import { sendError } from './utils/response';

const app = express();

// Corps brut pour la vérification HMAC du webhook paiement
app.use('/api/v1/webhooks/payment', express.raw({ type: 'application/json' }), (req: RawBodyRequest, _res, next) => {
  if (Buffer.isBuffer(req.body)) req.rawBody = req.body;
  next();
});
app.use(express.json());

// Documentation Swagger / OpenAPI
const projectRoot = path.basename(process.cwd()) === 'backend' ? process.cwd() : path.resolve(process.cwd(), 'backend');
const specPath = path.resolve(projectRoot, 'openapi.yaml');
const CDN = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5';

if (fs.existsSync(specPath)) {
  const spec = yaml.load(specPath);
  app.get('/api/docs/openapi.json', (_req, res) => { res.json(spec); });
  app.get('/api/docs', (_req, res) => {
    res.type('html').send(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>API Docs</title>
<link rel="stylesheet" href="${CDN}/swagger-ui.css"></head><body><div id="swagger-ui"></div>
<script src="${CDN}/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({ url: '/api/docs/openapi.json', dom_id: '#swagger-ui' });</script></body></html>`);
  });
}

app.get('/health', (_req, res) => { res.json({ success: true, status: 'ok' }); });
app.use('/api/v1', apiRoutes);
app.use((_req, res) => sendError(res, 'Route introuvable', 404));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) return sendError(res, err.message, err.statusCode, err.errors);
  console.error(err);
  return sendError(res, 'Erreur interne du serveur', 500);
});

export default app;