export type HighlightColor = 'amber' | 'sky' | 'mint' | 'coral';
export type DocumentKind = 'text' | 'web' | 'pdf';

export type Comment = {
  id: string;
  highlightId: string;
  body: string;
  createdAt: string;
};

export type Highlight = {
  id: string;
  documentId: string;
  startToken: number;
  endToken: number;
  color: HighlightColor;
  selectedText: string;
  createdAt: string;
  commentIds: string[];
};

export type DocumentRecord = {
  id: string;
  kind: DocumentKind;
  title: string;
  sourceUrl: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
  progressTokenIndex: number;
  pdfBlob?: Blob | null;
  highlights: Highlight[];
  comments: Comment[];
};

export type ReaderSettings = {
  wpm: number;
  chunkSize: 1 | 2 | 3;
  focusLetter: boolean;
  playing: boolean;
};
