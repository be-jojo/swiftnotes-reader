'use client';

import { useRouter } from 'next/navigation';
import { tokenize } from '@/lib/tokenize';
import { useReaderStore } from '@/store/use-reader-store';

export function LocalLibrary() {
  const router = useRouter();
  const documents = useReaderStore((state) => state.documents);
  const setActiveDocument = useReaderStore((state) => state.setActiveDocument);

  if (documents.length === 0) {
    return null;
  }

  return (
    <section className="mt-8 panel p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-accent-ink">Local Library</h2>
        <p className="text-sm text-muted">Stored in this browser</p>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {documents.map((document) => {
          const totalTokens = Math.max(1, tokenize(document.content).length);
          const progress = Math.min(
            100,
            Math.round(((document.progressTokenIndex + 1) / totalTokens) * 100),
          );

          return (
            <button
              key={document.id}
              type="button"
              onClick={() => {
                setActiveDocument(document.id);
                router.push('/reader');
              }}
              className="rounded-3xl border bg-white p-5 text-left transition hover:border-accent-sky"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-accent-ink">{document.title}</h3>
                <span className="rounded-full bg-panel px-3 py-1 text-xs font-semibold uppercase text-muted">
                  {document.kind}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">
                {document.sourceUrl || (document.kind === 'pdf' ? 'Local PDF' : 'Stored locally')}
              </p>
              <div className="mt-4 h-2 rounded-full bg-panel">
                <div className="h-full rounded-full bg-accent-mint" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 text-sm text-muted">
                Progress {progress}% • {document.highlights.length} highlights
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
