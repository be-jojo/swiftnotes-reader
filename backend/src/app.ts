import cors from 'cors';
import express from 'express';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { documentRouter } from './routes/document-routes.js';
import { highlightRouter } from './routes/highlight-routes.js';

export const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
  }),
);
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/documents', documentRouter);
app.use('/api/highlights', highlightRouter);

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    return response.status(400).json({ message: 'Invalid request', issues: error.flatten() });
  }

  console.error(error);
  return response.status(500).json({ message: 'Internal server error' });
});
