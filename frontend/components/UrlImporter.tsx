'use client';

import { useState } from 'react';

type UrlImporterProps = {
  onImport: (url: string) => Promise<void>;
};

export function UrlImporter({ onImport }: UrlImporterProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleImport() {
    if (!url.trim()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onImport(url.trim());
      setUrl('');
    } catch {
      setError('Could not import this webpage.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <input
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        placeholder="https://example.com/article"
        className="mt-4 w-full rounded-2xl border bg-white px-4 py-3 text-sm outline-none"
      />
      <button
        type="button"
        onClick={handleImport}
        disabled={loading}
        className="mt-6 w-full rounded-2xl bg-accent-sky px-5 py-3 text-sm font-semibold text-accent-ink disabled:opacity-60"
      >
        {loading ? 'Importing...' : 'Import Article'}
      </button>
      {error ? <p className="mt-3 text-sm text-accent-coral">{error}</p> : null}
    </>
  );
}
