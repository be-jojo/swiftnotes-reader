import type { Metadata } from 'next';
import './globals.css';

if (typeof window === 'undefined') {
  const globalRef = globalThis as unknown as {
    localStorage?: { getItem?: unknown } | undefined;
  };

  if (globalRef.localStorage && typeof globalRef.localStorage.getItem !== 'function') {
    try {
      delete globalRef.localStorage;
    } catch {
      globalRef.localStorage = undefined;
    }
  }
}

export const metadata: Metadata = {
  title: 'SwiftNotes Reader',
  description: 'Actual reading product with speed reading, highlights, comments, and library.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
