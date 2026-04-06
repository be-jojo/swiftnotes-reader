import type { Request, Response } from 'express';
import { z } from 'zod';
import { addHighlight, listHighlights } from '../services/document-service.js';

const highlightSchema = z.object({
  documentId: z.string().min(1),
  startToken: z.number().int().min(0),
  endToken: z.number().int().min(0),
  color: z.string().min(1),
  selectedText: z.string().min(1),
  comment: z.string().optional(),
});

export async function postHighlight(request: Request, response: Response) {
  const payload = highlightSchema.parse(request.body);
  response.status(201).json(await addHighlight(payload));
}

export async function getHighlights(request: Request, response: Response) {
  const documentId = z.string().min(1).parse(request.params.documentId);
  response.json({ data: await listHighlights(documentId) });
}
