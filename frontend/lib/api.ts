import type { DocumentRecord, HighlightColor } from './types';

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:4000/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function importFromUrl(url: string): Promise<{ title: string; content: string; sourceUrl: string }> {
  return request('/documents/import-url', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export async function importPdf(file: File): Promise<{ title: string; content: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${apiBase}/documents/import-pdf`, {
    method: 'POST',
    body: formData,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`PDF import failed: ${response.status}`);
  }

  return response.json() as Promise<{ title: string; content: string }>;
}

export async function saveDocument(document: Pick<DocumentRecord, 'title' | 'content' | 'sourceUrl'>) {
  return request<{ id: string }>('/documents', {
    method: 'POST',
    body: JSON.stringify(document),
  });
}

export async function saveHighlight(payload: {
  documentId: string;
  startToken: number;
  endToken: number;
  color: HighlightColor;
  selectedText: string;
  comment?: string;
}) {
  return request<{ id: string }>('/highlights', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
