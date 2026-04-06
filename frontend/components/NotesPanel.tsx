'use client';

import type { Comment, Highlight } from '@/lib/types';

function scrollToToken(tokenIndex: number) {
  const element = document.getElementById(`token-${tokenIndex}`);
  element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

export function NotesPanel({
  highlights,
  comments,
}: {
  highlights: Highlight[];
  comments: Comment[];
}) {
  return (
    <div className="panel h-full p-5">
      <p className="panel-title">Notes panel</p>
      <div className="mt-4 space-y-4">
        {highlights.length === 0 ? (
          <div className="rounded-3xl border bg-white px-4 py-5 text-sm text-muted">
            Select text in the document pane to create your first highlight and note.
          </div>
        ) : null}

        {highlights.map((highlight) => {
          const linkedComments = comments.filter((comment) => comment.highlightId === highlight.id);

          return (
            <button
              key={highlight.id}
              type="button"
              onClick={() => scrollToToken(highlight.startToken)}
              className="block w-full rounded-3xl border bg-white px-4 py-4 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  tokens {highlight.startToken}-{highlight.endToken}
                </span>
                <span className="text-xs font-semibold capitalize text-accent-ink">{highlight.color}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-accent-ink">{highlight.selectedText}</p>
              {linkedComments.map((comment) => (
                <p key={comment.id} className="mt-3 rounded-2xl bg-panel px-3 py-3 text-sm text-muted">
                  {comment.body}
                </p>
              ))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
