import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Invoice Generator',
  description: 'Invoice and receipt generator for Rata, Tanam and Vinir orders (data from Metabase).',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
