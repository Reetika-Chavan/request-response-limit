import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Launch Headers - Limits Testing',
  description: 'Test request and response limits across AWS, Azure, and GCP',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

