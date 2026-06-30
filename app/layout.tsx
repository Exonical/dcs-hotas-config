import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DCS HOTAS Configurator',
  description:
    'Visually create DCS World control profiles for your HOTAS and export DCS-importable .diff.lua files. Runs entirely in your browser.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Default to dark mode; a toggle can hydrate this class later.
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
