import { randomUUID } from 'crypto';
import { Pool } from 'pg';
import { env } from '../config/env.js';
import type { DocumentPayload, HighlightPayload } from '../types.js';

const pool = env.DATABASE_URL ? new Pool({ connectionString: env.DATABASE_URL }) : null;

const memoryDocuments: DocumentPayload[] = [];
const memoryHighlights: HighlightPayload[] = [];

export async function listDocumentsRepository() {
  if (!pool) {
    return memoryDocuments;
  }

  const result = await pool.query(
    `SELECT id, title, source_url AS "sourceUrl", content_text AS content, created_at AS "createdAt"
     FROM documents
     ORDER BY created_at DESC`,
  );

  return result.rows as DocumentPayload[];
}

export async function createDocumentRepository(input: {
  title: string;
  sourceUrl?: string | null;
  content: string;
}) {
  const document = {
    id: randomUUID(),
    title: input.title,
    sourceUrl: input.sourceUrl ?? null,
    content: input.content,
    createdAt: new Date().toISOString(),
  };

  if (!pool) {
    memoryDocuments.unshift(document);
    return document;
  }

  await pool.query(
    `INSERT INTO documents (id, title, source_url, content_text, token_count)
     VALUES ($1, $2, $3, $4, $5)`,
    [document.id, document.title, document.sourceUrl, document.content, document.content.split(/\s+/).length],
  );

  return document;
}

export async function addHighlightRepository(input: Omit<HighlightPayload, 'id'>) {
  const highlight = {
    id: randomUUID(),
    ...input,
  };

  if (!pool) {
    memoryHighlights.push(highlight);
    return highlight;
  }

  await pool.query(
    `INSERT INTO highlights (id, document_id, start_token, end_token, color, selected_text)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      highlight.id,
      highlight.documentId,
      highlight.startToken,
      highlight.endToken,
      highlight.color,
      highlight.selectedText,
    ],
  );

  return highlight;
}

export async function listHighlightsRepository(documentId: string) {
  if (!pool) {
    return memoryHighlights.filter((entry) => entry.documentId === documentId);
  }

  const result = await pool.query(
    `SELECT id,
            document_id AS "documentId",
            start_token AS "startToken",
            end_token AS "endToken",
            color,
            selected_text AS "selectedText"
     FROM highlights
     WHERE document_id = $1
     ORDER BY created_at ASC`,
    [documentId],
  );

  return result.rows as HighlightPayload[];
}
