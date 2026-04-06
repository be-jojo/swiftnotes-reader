'use client';

import { useMemo, useState } from 'react';
import { clampRange, tokenize } from '@/lib/tokenize';
import type { Highlight, HighlightColor } from '@/lib/types';
import { useReaderStore } from '@/store/use-reader-store';

const colorMap: Record<HighlightColor, string> = {
  amber: 'bg-accent-amber/45',
  sky: 'bg-accent-sky/35',
  mint: 'bg-accent-mint/40',
  coral: 'bg-accent-coral/35',
};

export function HighlightLayer({
  documentId,
  content,
  highlights,
}: {
  documentId: string;
  content: string;
  highlights: Highlight[];
}) {
  const tokens = useMemo(() => tokenize(content), [content]);
  const selectionDraft = useReaderStore((state) => state.selectionDraft);
  const setSelectionDraft = useReaderStore((state) => state.setSelectionDraft);
  const addHighlight = useReaderStore((state) => state.addHighlight);
  const currentTokenIndex = useReaderStore((state) => state.currentTokenIndex);
  const setCurrentTokenIndex = useReaderStore((state) => state.setCurrentTokenIndex);
  const setPlaying = useReaderStore((state) => state.setPlaying);
  const [color, setColor] = useState<HighlightColor>('amber');
  const [comment, setComment] = useState('');

  function handleMouseUp() {
    const selection = window.getSelection();

    if (!selection) {
      return;
    }

    if (selection.isCollapsed) {
      const anchorElement = selection.anchorNode?.parentElement?.closest('[data-token-index]');

      if (!anchorElement) {
        return;
      }

      const anchorIndex = Number(anchorElement.getAttribute('data-token-index'));

      if (Number.isNaN(anchorIndex)) {
        return;
      }

      setSelectionDraft(null);
      setCurrentTokenIndex(anchorIndex);
      setPlaying(false);
      return;
    }

    const anchorElement = selection.anchorNode?.parentElement?.closest('[data-token-index]');
    const focusElement = selection.focusNode?.parentElement?.closest('[data-token-index]');

    if (!anchorElement || !focusElement) {
      return;
    }

    const anchorIndex = Number(anchorElement.getAttribute('data-token-index'));
    const focusIndex = Number(focusElement.getAttribute('data-token-index'));

    if (Number.isNaN(anchorIndex) || Number.isNaN(focusIndex)) {
      return;
    }

    const { start, end } = clampRange(anchorIndex, focusIndex);
    const text = tokens.slice(start, end + 1).join(' ');
    setSelectionDraft({ startToken: start, endToken: end, text });
  }

  function handleSaveHighlight() {
    if (!selectionDraft) {
      return;
    }

    addHighlight({
      documentId,
      startToken: selectionDraft.startToken,
      endToken: selectionDraft.endToken,
      color,
      selectedText: selectionDraft.text,
      comment: comment.trim() || undefined,
    });

    setComment('');
    window.getSelection()?.removeAllRanges();
  }

  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="panel-title">Document text</p>
        <p className="text-sm text-muted">{tokens.length} tokens</p>
      </div>

      {selectionDraft ? (
        <div className="mt-4 rounded-3xl border bg-white p-4">
          <p className="text-sm font-semibold text-accent-ink">New highlight</p>
          <p className="mt-1 text-sm text-muted line-clamp-3">{selectionDraft.text}</p>
          <div className="mt-3 flex gap-2">
            {(['amber', 'sky', 'mint', 'coral'] as HighlightColor[]).map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setColor(entry)}
                className={`h-8 w-8 rounded-full border ${colorMap[entry]} ${
                  color === entry ? 'ring-2 ring-accent-ink' : ''
                }`}
              />
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Add a note to this highlight"
            className="mt-3 h-24 w-full rounded-2xl border bg-panel px-4 py-3 text-sm outline-none"
          />
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              onClick={handleSaveHighlight}
              className="rounded-2xl bg-accent-ink px-4 py-2 text-sm font-semibold text-white"
            >
              Save highlight
            </button>
            <button
              type="button"
              onClick={() => setSelectionDraft(null)}
              className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div
        className="mt-5 max-h-[68vh] overflow-y-auto rounded-3xl border bg-white p-5 text-[15px] leading-8"
        onMouseUp={handleMouseUp}
      >
        {tokens.map((token, index) => {
          const highlight = highlights.find(
            (entry) => index >= entry.startToken && index <= entry.endToken,
          );

          return (
            <span
              key={`${token}-${index}`}
              id={`token-${index}`}
              data-token-index={index}
              className={`token ${highlight ? colorMap[highlight.color] : ''} ${
                index === currentTokenIndex ? 'token-current ring-1 ring-accent-sky/40' : ''
              }`}
            >
              {token}{' '}
            </span>
          );
        })}
      </div>
    </div>
  );
}
