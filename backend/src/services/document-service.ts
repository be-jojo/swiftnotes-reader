import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import pdf from 'pdf-parse';
import {
  addHighlightRepository,
  createDocumentRepository,
  listDocumentsRepository,
  listHighlightsRepository,
} from '../repositories/document-repository.js';

function normalizeText(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

export async function importUrlContent(url: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch URL: ${response.status}`);
  }

  const html = await response.text();
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const article = reader.parse();

  return {
    title: article?.title?.trim() || dom.window.document.title || 'Imported article',
    sourceUrl: url,
    content: normalizeText(article?.textContent || dom.window.document.body.textContent || ''),
  };
}

export async function importPdfContent(fileBuffer: Buffer, fileName: string) {
  const parsed = await pdf(fileBuffer);

  return {
    title: fileName.replace(/\.pdf$/i, '') || 'Uploaded PDF',
    content: normalizeText(parsed.text),
  };
}

export async function createDocument(input: {
  title: string;
  sourceUrl?: string | null;
  content: string;
}) {
  return createDocumentRepository(input);
}

export async function listDocuments() {
  return listDocumentsRepository();
}

export async function addHighlight(input: {
  documentId: string;
  startToken: number;
  endToken: number;
  color: string;
  selectedText: string;
  comment?: string;
}) {
  return addHighlightRepository(input);
}

export async function listHighlights(documentId: string) {
  return listHighlightsRepository(documentId);
}
