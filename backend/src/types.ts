export type DocumentPayload = {
  id: string;
  title: string;
  sourceUrl: string | null;
  content: string;
  createdAt: string;
};

export type HighlightPayload = {
  id: string;
  documentId: string;
  startToken: number;
  endToken: number;
  color: string;
  selectedText: string;
  comment?: string;
};
