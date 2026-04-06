'use client';

type PdfUploaderProps = {
  onFileSelect: (file: File | null) => void;
  loading: boolean;
  fileName?: string;
};

export function PdfUploader({ onFileSelect, loading, fileName }: PdfUploaderProps) {
  return (
    <label className="mt-6 flex cursor-pointer items-center justify-center rounded-3xl border border-dashed bg-white px-4 py-16 text-sm font-semibold text-accent-ink">
      <input
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
      />
      {loading ? 'Reading PDF...' : fileName || 'Choose PDF'}
    </label>
  );
}
