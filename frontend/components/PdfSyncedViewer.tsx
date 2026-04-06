'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type PdfWord = {
  id: string;
  pageNumber: number;
  tokenIndex: number;
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

type PdfPageData = {
  pageNumber: number;
  width: number;
  height: number;
  canvasDataUrl: string;
  words: PdfWord[];
};

function splitWords(value: string) {
  return value.split(/\s+/).filter(Boolean);
}

export function PdfSyncedViewer({
  file,
  currentTokenIndex,
}: {
  file: Blob;
  currentTokenIndex: number;
}) {
  const [pages, setPages] = useState<PdfPageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      setLoading(true);
      setError('');

      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.min.mjs',
          import.meta.url,
        ).toString();

        const data = await file.arrayBuffer();
        const loadingTask = pdfjs.getDocument({ data });
        const pdf = await loadingTask.promise;
        const nextPages: PdfPageData[] = [];
        let runningTokenIndex = 0;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1.3 });

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');

          if (!context) {
            throw new Error('Could not create PDF canvas context');
          }

          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);

          await page.render({
            canvasContext: context,
            viewport,
          }).promise;

          const textContent = await page.getTextContent();
          const words: PdfWord[] = [];

          textContent.items.forEach((item) => {
            if (!('str' in item) || typeof item.str !== 'string' || !item.str.trim()) {
              return;
            }

            const tokens = splitWords(item.str);

            if (tokens.length === 0) {
              return;
            }

            const transform = pdfjs.Util.transform(viewport.transform, item.transform);
            const fontHeight = Math.hypot(transform[2], transform[3]) || 14;
            const fullWidth = Math.max(item.width * viewport.scale, tokens.length * fontHeight * 0.45);
            const baselineLeft = transform[4];
            const baselineTop = transform[5] - fontHeight;
            const totalCharacters = tokens.join('').length || tokens.length;
            let consumedWidth = 0;

            tokens.forEach((token) => {
              const ratio = Math.max(token.length / totalCharacters, 0.05);
              const width = Math.max(fullWidth * ratio, fontHeight * 0.4);
              words.push({
                id: `pdf-word-${pageNumber}-${runningTokenIndex}`,
                pageNumber,
                tokenIndex: runningTokenIndex,
                text: token,
                left: baselineLeft + consumedWidth,
                top: baselineTop,
                width,
                height: fontHeight * 1.15,
              });
              consumedWidth += width + fontHeight * 0.12;
              runningTokenIndex += 1;
            });
          });

          nextPages.push({
            pageNumber,
            width: viewport.width,
            height: viewport.height,
            canvasDataUrl: canvas.toDataURL(),
            words,
          });
        }

        if (!cancelled) {
          setPages(nextPages);
        }
      } catch (nextError) {
        console.error(nextError);
        if (!cancelled) {
          setError('Could not render this PDF viewer.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadPdf();

    return () => {
      cancelled = true;
    };
  }, [file]);

  const activeWordId = useMemo(() => {
    for (const page of pages) {
      const word = page.words.find((entry) => entry.tokenIndex === currentTokenIndex);
      if (word) {
        return word.id;
      }
    }
    return '';
  }, [currentTokenIndex, pages]);

  useEffect(() => {
    if (!activeWordId) {
      return;
    }

    const element = containerRef.current?.querySelector<HTMLElement>(`#${activeWordId}`);
    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [activeWordId]);

  if (loading) {
    return <div className="rounded-3xl border bg-white p-6 text-sm text-muted">Preparing synchronized PDF preview...</div>;
  }

  if (error) {
    return <div className="rounded-3xl border bg-white p-6 text-sm text-accent-coral">{error}</div>;
  }

  return (
    <div ref={containerRef} className="max-h-[68vh] space-y-5 overflow-y-auto rounded-3xl border bg-white p-4">
      {pages.map((page) => (
        <div
          key={page.pageNumber}
          className="relative mx-auto overflow-hidden rounded-2xl border bg-panel"
          style={{ width: page.width, minHeight: page.height }}
        >
          <img
            src={page.canvasDataUrl}
            alt={`PDF page ${page.pageNumber}`}
            className="block w-full"
          />
          <div className="pointer-events-none absolute inset-0">
            {page.words.map((word) => (
              <span
                key={word.id}
                id={word.id}
                className={`absolute rounded-sm transition-all ${
                  word.tokenIndex === currentTokenIndex
                    ? 'bg-accent-amber/65 ring-2 ring-accent-coral/45'
                    : ''
                }`}
                style={{
                  left: word.left,
                  top: word.top,
                  width: word.width,
                  height: word.height,
                }}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
