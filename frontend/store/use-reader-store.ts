'use client';

import { create } from 'zustand';
import { starterDocument } from '@/lib/demo-document';
import { upsertStoredDocument, listStoredDocuments } from '@/lib/local-library';
import { clampRange } from '@/lib/tokenize';
import type { DocumentKind, DocumentRecord, HighlightColor, ReaderSettings } from '@/lib/types';

type SelectionDraft = {
  startToken: number;
  endToken: number;
  text: string;
} | null;

type ReaderStore = {
  documents: DocumentRecord[];
  activeDocumentId: string;
  settings: ReaderSettings;
  currentTokenIndex: number;
  selectionDraft: SelectionDraft;
  hydrated: boolean;
  bootstrap: () => Promise<void>;
  createDocument: (payload: {
    kind: DocumentKind;
    title: string;
    content: string;
    sourceUrl?: string | null;
    pdfBlob?: Blob | null;
  }) => string;
  persistDocument: (documentId: string) => Promise<void>;
  setActiveDocument: (id: string) => void;
  setWpm: (wpm: number) => void;
  setChunkSize: (chunkSize: 1 | 2 | 3) => void;
  setPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  toggleFocusLetter: () => void;
  setCurrentTokenIndex: (index: number) => void;
  restartReading: () => void;
  skipTokens: (delta: number, totalTokens: number) => void;
  setSelectionDraft: (draft: SelectionDraft) => void;
  addHighlight: (payload: {
    documentId: string;
    startToken: number;
    endToken: number;
    color: HighlightColor;
    selectedText: string;
    comment?: string;
  }) => void;
};

const defaultSettings: ReaderSettings = {
  wpm: 360,
  chunkSize: 1,
  focusLetter: true,
  playing: false,
};

function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function createDocumentRecord(input: {
  id?: string;
  kind: DocumentKind;
  title: string;
  sourceUrl?: string | null;
  content: string;
  pdfBlob?: Blob | null;
}): DocumentRecord {
  const now = new Date().toISOString();
  return {
    id: input.id ?? createId('doc'),
    kind: input.kind,
    title: input.title,
    sourceUrl: input.sourceUrl ?? null,
    content: input.content,
    createdAt: now,
    updatedAt: now,
    progressTokenIndex: 0,
    pdfBlob: input.pdfBlob ?? null,
    highlights: [],
    comments: [],
  };
}

export const useReaderStore = create<ReaderStore>((set, get) => ({
  documents: [],
  activeDocumentId: '',
  settings: defaultSettings,
  currentTokenIndex: 0,
  selectionDraft: null,
  hydrated: false,
  bootstrap: async () => {
    if (get().hydrated) {
      return;
    }

    const storedDocuments = await listStoredDocuments();

    if (storedDocuments.length > 0) {
      set({
        documents: storedDocuments,
        activeDocumentId: storedDocuments[0].id,
        currentTokenIndex: storedDocuments[0].progressTokenIndex ?? 0,
        hydrated: true,
      });
      return;
    }

    const starter = createDocumentRecord({
      kind: 'text',
      title: 'Welcome to SwiftNotes Reader',
      content: starterDocument,
    });

    await upsertStoredDocument(starter);

    set({
      documents: [starter],
      activeDocumentId: starter.id,
      currentTokenIndex: 0,
      hydrated: true,
    });
  },
  createDocument: ({ kind, title, content, sourceUrl, pdfBlob }) => {
    const nextDocument = createDocumentRecord({
      kind,
      title,
      content,
      sourceUrl,
      pdfBlob,
    });

    set((state) => ({
      documents: [nextDocument, ...state.documents],
      activeDocumentId: nextDocument.id,
      currentTokenIndex: 0,
      selectionDraft: null,
    }));

    void upsertStoredDocument(nextDocument);

    return nextDocument.id;
  },
  persistDocument: async (documentId) => {
    const document = get().documents.find((entry) => entry.id === documentId);
    if (!document) {
      return;
    }
    await upsertStoredDocument(document);
  },
  setActiveDocument: (id) =>
    set((state) => {
      const document = state.documents.find((entry) => entry.id === id);
      return {
        activeDocumentId: id,
        currentTokenIndex: document?.progressTokenIndex ?? 0,
        selectionDraft: null,
      };
    }),
  setWpm: (wpm) => set((state) => ({ settings: { ...state.settings, wpm } })),
  setChunkSize: (chunkSize) => set((state) => ({ settings: { ...state.settings, chunkSize } })),
  setPlaying: (playing) => set((state) => ({ settings: { ...state.settings, playing } })),
  togglePlay: () => set((state) => ({ settings: { ...state.settings, playing: !state.settings.playing } })),
  toggleFocusLetter: () =>
    set((state) => ({ settings: { ...state.settings, focusLetter: !state.settings.focusLetter } })),
  setCurrentTokenIndex: (index) =>
    set((state) => ({
      currentTokenIndex: Math.max(0, index),
      documents: state.documents.map((document) =>
        document.id === state.activeDocumentId
          ? {
              ...document,
              progressTokenIndex: Math.max(0, index),
              updatedAt: new Date().toISOString(),
            }
          : document,
      ),
    })),
  restartReading: () =>
    set((state) => ({
      currentTokenIndex: 0,
      documents: state.documents.map((document) =>
        document.id === state.activeDocumentId
          ? {
              ...document,
              progressTokenIndex: 0,
              updatedAt: new Date().toISOString(),
            }
          : document,
      ),
      settings: { ...state.settings, playing: false },
    })),
  skipTokens: (delta, totalTokens) =>
    set((state) => {
      const nextIndex = Math.max(0, Math.min(totalTokens - 1, state.currentTokenIndex + delta));
      return {
        currentTokenIndex: nextIndex,
        documents: state.documents.map((document) =>
          document.id === state.activeDocumentId
            ? {
                ...document,
                progressTokenIndex: nextIndex,
                updatedAt: new Date().toISOString(),
              }
            : document,
        ),
      };
    }),
  setSelectionDraft: (selectionDraft) => set({ selectionDraft }),
  addHighlight: ({ documentId, startToken, endToken, color, selectedText, comment }) => {
    const { start, end } = clampRange(startToken, endToken);
    const highlightId = createId('hl');
    const commentId = comment ? createId('cm') : null;

    let updatedDocument: DocumentRecord | undefined;

    set((state) => ({
      documents: state.documents.map((document) => {
        if (document.id !== documentId) {
          return document;
        }

        const nextComments = commentId
          ? [
              ...document.comments,
              {
                id: commentId,
                highlightId,
                body: comment ?? '',
                createdAt: new Date().toISOString(),
              },
            ]
          : document.comments;

        updatedDocument = {
          ...document,
          updatedAt: new Date().toISOString(),
          highlights: [
            ...document.highlights,
            {
              id: highlightId,
              documentId,
              startToken: start,
              endToken: end,
              color,
              selectedText,
              createdAt: new Date().toISOString(),
              commentIds: commentId ? [commentId] : [],
            },
          ],
          comments: nextComments,
        };

        return updatedDocument;
      }),
      selectionDraft: null,
    }));

    if (updatedDocument) {
      void upsertStoredDocument(updatedDocument);
    }
  },
}));
