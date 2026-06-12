import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'MenuProfit AI',
  description: 'Food cost, menu engineering e menu digitale per ristoranti.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
