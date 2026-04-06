import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  createDocument,
  importPdfContent,
  importUrlContent,
  listDocuments,
} from '../services/document-service.js';

const documentSchema = z.object({
  title: z.string().min(1),
  sourceUrl: z.string().url().nullable().optional(),
  content: z.string().min(1),
});

const importSchema = z.object({
  url: z.string().url(),
});

export async function getDocuments(_request: Request, response: Response) {
  response.json({ data: await listDocuments() });
}

export async function postDocument(request: Request, response: Response) {
  const payload = documentSchema.parse(request.body);
  const document = await createDocument(payload);
  response.status(201).json(document);
}

export async function postImportUrl(request: Request, response: Response) {
  const payload = importSchema.parse(request.body);
  const imported = await importUrlContent(payload.url);
  response.status(200).json(imported);
}

export async function postImportPdf(request: Request, response: Response) {
  const file = request.file;

  if (!file) {
    response.status(400).json({ message: 'PDF file is required' });
    return;
  }

  const imported = await importPdfContent(file.buffer, file.originalname);
  response.status(200).json(imported);
}
