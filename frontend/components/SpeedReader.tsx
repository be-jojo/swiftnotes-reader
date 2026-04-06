'use client';

import { useEffect, useMemo, useRef } from 'react';
import { tokenize } from '@/lib/tokenize';
import { useReaderStore } from '@/store/use-reader-store';

function renderChunk(chunk: string[], focusLetter: boolean) {
  const text = chunk.join(' ');

  if (!focusLetter || text.length === 0) {
    return text;
  }

  return (
    <>
      <span className="text-accent-amber">{text[0]}</span>
      {text.slice(1)}
    </>
  );
}

export function SpeedReader({ content }: { content: string }) {
  const tokens = useMemo(() => tokenize(content), [content]);
  const settings = useReaderStore((state) => state.settings);
  const currentTokenIndex = useReaderStore((state) => state.currentTokenIndex);
  const setCurrentTokenIndex = useReaderStore((state) => state.setCurrentTokenIndex);
  const setPlaying = useReaderStore((state) => state.setPlaying);
  const restartReading = useReaderStore((state) => state.restartReading);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const currentIndexRef = useRef(currentTokenIndex);

  useEffect(() => {
    currentIndexRef.current = currentTokenIndex;
  }, [currentTokenIndex]);

  useEffect(() => {
    if (!settings.playing || tokens.length === 0) {
      return;
    }

    const tick = (time: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = time;
      }

      const currentChunk = tokens.slice(
        currentIndexRef.current,
        currentIndexRef.current + settings.chunkSize,
      );
      const joined = currentChunk.join(' ');
      const punctuationPause = /[.,;:!?]$/.test(joined) ? 1.8 : 1;
      const msPerStep = (60_000 / settings.wpm) * settings.chunkSize * punctuationPause;

      if (time - lastTimeRef.current >= msPerStep) {
        const reachedEnd = currentIndexRef.current + settings.chunkSize >= tokens.length;
        const nextIndex = reachedEnd ? tokens.length - 1 : currentIndexRef.current + settings.chunkSize;
        currentIndexRef.current = nextIndex;
        setCurrentTokenIndex(nextIndex);
        lastTimeRef.current = time;

        if (reachedEnd) {
          setPlaying(false);
          return;
        }
      }

      frameRef.current = window.requestAnimationFrame(tick);
    };

    frameRef.current = window.requestAnimationFrame(tick);

    return () => {
      lastTimeRef.current = 0;
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [setCurrentTokenIndex, setPlaying, settings.chunkSize, settings.playing, settings.wpm, tokens]);

  const chunk = tokens.slice(currentTokenIndex, currentTokenIndex + settings.chunkSize);
  const finished = tokens.length > 0 && currentTokenIndex >= tokens.length - 1 && !settings.playing;

  return (
    <div className="panel flex min-h-[420px] items-center justify-center p-8">
      <div className="text-center">
        <p className="panel-title">Speed reader</p>
        <div className="mt-6 text-5xl font-bold tracking-tight text-accent-ink sm:text-6xl">
          {renderChunk(chunk, settings.focusLetter)}
        </div>
        <p className="mt-5 text-sm text-muted">
          Token {Math.min(tokens.length, currentTokenIndex + 1)} of {tokens.length}
        </p>
        {finished ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm font-semibold text-accent-ink">Finished reading. Restart or click any word in the document to resume from that point.</p>
            <button
              type="button"
              onClick={restartReading}
              className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-accent-ink"
            >
              Reread From Start
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
