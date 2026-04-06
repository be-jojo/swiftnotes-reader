'use client';

import { useMemo } from 'react';
import { useReaderStore } from '@/store/use-reader-store';

export function ReaderControls({ totalTokens }: { totalTokens: number }) {
  const settings = useReaderStore((state) => state.settings);
  const currentTokenIndex = useReaderStore((state) => state.currentTokenIndex);
  const setWpm = useReaderStore((state) => state.setWpm);
  const setChunkSize = useReaderStore((state) => state.setChunkSize);
  const setCurrentTokenIndex = useReaderStore((state) => state.setCurrentTokenIndex);
  const restartReading = useReaderStore((state) => state.restartReading);
  const togglePlay = useReaderStore((state) => state.togglePlay);
  const toggleFocusLetter = useReaderStore((state) => state.toggleFocusLetter);
  const skipTokens = useReaderStore((state) => state.skipTokens);

  const progress = useMemo(() => {
    if (!totalTokens) return 0;
    return Math.min(100, Math.round((currentTokenIndex / totalTokens) * 100));
  }, [currentTokenIndex, totalTokens]);

  return (
    <div className="panel p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid grid-cols-3 gap-3 lg:w-[320px]">
          <button
            type="button"
            onClick={() => skipTokens(-settings.chunkSize * 10, totalTokens)}
            className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold"
          >
            -10
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="rounded-2xl bg-accent-ink px-4 py-3 text-sm font-semibold text-white"
          >
            {settings.playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => skipTokens(settings.chunkSize * 10, totalTokens)}
            className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold"
          >
            +10
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:w-[260px]">
          <button
            type="button"
            onClick={restartReading}
            className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold"
          >
            Restart
          </button>
          <button
            type="button"
            onClick={() => setCurrentTokenIndex(Math.max(0, currentTokenIndex - settings.chunkSize))}
            className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold"
          >
            Back 1 step
          </button>
        </div>

        <div className="lg:w-[320px]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">WPM</span>
            <span className="font-semibold">{settings.wpm}</span>
          </div>
          <input
            type="range"
            min="120"
            max="900"
            step="10"
            value={settings.wpm}
            onChange={(event) => setWpm(Number(event.target.value))}
            className="mt-2 w-full"
          />
        </div>

        <div className="lg:w-[260px]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Chunk size</span>
            <span className="font-semibold">{settings.chunkSize}</span>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setChunkSize(value as 1 | 2 | 3)}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${
                  settings.chunkSize === value ? 'bg-accent-sky text-accent-ink' : 'bg-white'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFocusLetter}
          className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold lg:w-[180px]"
        >
          Focus letter: {settings.focusLetter ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
}
