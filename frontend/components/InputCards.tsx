'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { importFromUrl, importPdf } from '@/lib/api';
import { useReaderStore } from '@/store/use-reader-store';
import { PdfUploader } from '@/components/PdfUploader';
import { UrlImporter } from '@/components/UrlImporter';
import { LocalLibrary } from '@/components/LocalLibrary';

export function InputCards() {
  const router = useRouter();
  const bootstrap = useReaderStore((state) => state.bootstrap);
  const hydrated = useReaderStore((state) => state.hydrated);
  const createDocument = useReaderStore((state) => state.createDocument);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  function openReader() {
    router.push('/reader');
  }

  function handlePasteStart() {
    if (!content.trim()) {
      return;
    }

    createDocument({
      kind: 'text',
      title: title.trim() || 'Pasted text',
      content: content.trim(),
      sourceUrl: null,
    });
    openReader();
  }

  async function handleImportUrl(nextUrl: string) {
    try {
      const payload = await importFromUrl(nextUrl);
      createDocument({
        kind: 'web',
        title: payload.title,
        content: payload.content,
        sourceUrl: payload.sourceUrl,
      });
      openReader();
    } catch {
      throw new Error('import failed');
    }
  }

  async function handlePdfImport() {
    if (!pdfFile) {
      return;
    }
    setPdfLoading(true);
    setPdfError('');

    try {
      const payload = await importPdf(pdfFile);
      createDocument({
        kind: 'pdf',
        title: payload.title,
        content: payload.content,
        sourceUrl: null,
        pdfBlob: pdfFile,
      });
      setPdfFile(null);
      openReader();
    } catch {
      setPdfError('Could not parse this PDF. Start the backend and try a text-based PDF.');
    } finally {
      setPdfLoading(false);
    }
  }

  return (
    <>
      {!hydrated ? (
        <div className="mb-6 panel p-6 text-sm text-muted">Loading your local documents...</div>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="panel p-6">
          <h2 className="text-xl font-semibold text-accent-ink">Paste Text</h2>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Optional title"
            className="mt-4 w-full rounded-2xl border bg-white px-4 py-3 text-sm outline-none"
          />
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Paste text here and start reading instantly."
            className="mt-3 h-64 w-full rounded-3xl border bg-white px-4 py-4 text-sm outline-none"
          />
          <button
            type="button"
            onClick={handlePasteStart}
            className="mt-4 w-full rounded-2xl bg-accent-ink px-5 py-3 text-sm font-semibold text-white"
          >
            Start Reading
          </button>
        </section>

        <section className="panel p-6">
          <h2 className="text-xl font-semibold text-accent-ink">Enter Webpage URL</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Imports readable article content and strips navigation, ads, and layout noise.
          </p>
          <UrlImporter onImport={handleImportUrl} />
        </section>

        <section className="panel p-6">
          <h2 className="text-xl font-semibold text-accent-ink">Upload PDF</h2>
          <p className="mt-4 text-sm leading-6 text-muted">
            Upload a PDF and keep the original file locally so it can be reopened later with progress preserved.
          </p>
          <PdfUploader
            onFileSelect={setPdfFile}
            loading={pdfLoading}
            fileName={pdfFile?.name}
          />
          <button
            type="button"
            onClick={handlePdfImport}
            disabled={!pdfFile || pdfLoading}
            className="mt-4 w-full rounded-2xl bg-accent-amber px-5 py-3 text-sm font-semibold text-accent-ink disabled:opacity-60"
          >
            Read PDF
          </button>
          {pdfError ? <p className="mt-3 text-sm text-accent-coral">{pdfError}</p> : null}
        </section>
      </div>
      <LocalLibrary />
    </>
  );
}
