import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BookMyPlay — Play. Connect. Learn. Earn.',
  description: 'Sports facility booking, equipment rentals, and athletic community platform.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans selection:bg-emerald-100 selection:text-emerald-900">
        <div className="mx-auto max-w-md min-h-screen bg-white shadow-sm sm:max-w-2xl md:max-w-4xl lg:max-w-5xl">
          {children}
        </div>
      </body>
    </html>
  );
}
