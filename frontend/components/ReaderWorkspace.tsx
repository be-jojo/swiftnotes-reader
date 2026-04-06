'use client';

import { useEffect, useState } from 'react';
import { HighlightLayer } from '@/components/HighlightLayer';
import { NotesPanel } from '@/components/NotesPanel';
import { PdfSyncedViewer } from '@/components/PdfSyncedViewer';
import { ReaderControls } from '@/components/ReaderControls';
import { SpeedReader } from '@/components/SpeedReader';
import { tokenize } from '@/lib/tokenize';
import { useReaderStore } from '@/store/use-reader-store';

export function ReaderWorkspace() {
  const bootstrap = useReaderStore((state) => state.bootstrap);
  const documents = useReaderStore((state) => state.documents);
  const activeDocumentId = useReaderStore((state) => state.activeDocumentId);
  const currentTokenIndex = useReaderStore((state) => state.currentTokenIndex);
  const hydrated = useReaderStore((state) => state.hydrated);
  const persistDocument = useReaderStore((state) => state.persistDocument);
  const settings = useReaderStore((state) => state.settings);
  const [pdfPaneMode, setPdfPaneMode] = useState<'pdf' | 'text'>('pdf');

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (!activeDocumentId) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void persistDocument(activeDocumentId);
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [activeDocumentId, currentTokenIndex, documents, persistDocument]);

  useEffect(() => {
    setPdfPaneMode('pdf');
  }, [activeDocumentId]);

  const document = documents.find((entry) => entry.id === activeDocumentId) ?? documents[0];

  if (!hydrated) {
    return (
      <div className="shell pb-10 pt-10">
        <div className="panel p-8 text-sm text-muted">Loading your local library...</div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="shell pb-10">
        <div className="panel p-8 text-sm text-muted">Document not found.</div>
      </div>
    );
  }

  const tokenCount = tokenize(document.content).length;
  const tokens = tokenize(document.content);
  const currentChunk = tokens.slice(currentTokenIndex, currentTokenIndex + settings.chunkSize).join(' ');
  const progress = tokenCount ? Math.min(100, Math.round(((currentTokenIndex + 1) / tokenCount) * 100)) : 0;

  return (
    <div className="min-h-screen">
      <header className="shell py-5">
        <div className="panel px-6 py-4">
          <h1 className="text-2xl font-bold text-accent-ink">SwiftNotes Reader</h1>
        </div>
      </header>
      <div className="shell pb-10">
        <div className="mb-6 panel px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">{document.title}</h2>
              <p className="mt-2 text-sm text-muted">
                {document.sourceUrl || (document.kind === 'pdf' ? 'Preserved local PDF' : 'Stored locally')} • {tokenCount} tokens • {document.highlights.length} highlights
              </p>
            </div>
            <a href="/" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-accent-ink">
              New Input
            </a>
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.8fr]">
          <div className="space-y-6">
            {document.kind === 'pdf' && document.pdfBlob ? (
              <div className="panel p-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPdfPaneMode('pdf')}
                    className={`rounded-2xl px-4 py-2 text-sm font-semibold ${
                      pdfPaneMode === 'pdf' ? 'bg-accent-ink text-white' : 'bg-white text-accent-ink'
                    }`}
                  >
                    PDF View
                  </button>
                  <button
                    type="button"
                    onClick={() => setPdfPaneMode('text')}
                    className={`rounded-2xl px-4 py-2 text-sm font-semibold ${
                      pdfPaneMode === 'text' ? 'bg-accent-ink text-white' : 'bg-white text-accent-ink'
                    }`}
                  >
                    Text For Notes
                  </button>
                </div>
              </div>
            ) : null}
            <div className="space-y-4">
              {document.kind === 'pdf' && document.pdfBlob && pdfPaneMode === 'pdf' ? (
                <div className="panel p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="panel-title">Original PDF</p>
                    <p className="text-sm text-muted">Active word follows reading progress</p>
                  </div>
                  <PdfSyncedViewer file={document.pdfBlob} currentTokenIndex={currentTokenIndex} />
                </div>
              ) : (
                <HighlightLayer
                  documentId={document.id}
                  content={document.content}
                  highlights={document.highlights}
                />
              )}
              <div className="panel p-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="panel-title">Reading Progress</p>
                  <p className="text-sm font-semibold text-accent-ink">
                    Token {Math.min(tokenCount, currentTokenIndex + 1)} of {tokenCount}
                  </p>
                </div>
                <p className="rounded-2xl bg-white px-4 py-4 text-sm leading-7 text-accent-ink">
                  <span className="mr-2 font-semibold text-muted">Reading now:</span>
                  {currentChunk || 'Ready to start'}
                </p>
                <div className="mt-4 h-3 rounded-full bg-white">
                  <div className="h-full rounded-full bg-accent-mint" style={{ width: `${progress}%` }} />
                </div>
                <p className="mt-3 text-sm text-muted">{progress}% completed</p>
              </div>
            </div>
            <div className="space-y-6">
              <SpeedReader content={document.content} />
              <ReaderControls totalTokens={tokenCount} />
            </div>
          </div>
          <NotesPanel highlights={document.highlights} comments={document.comments} />
        </div>
      </div>
    </div>
  );
}
