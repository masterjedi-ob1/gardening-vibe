import type { Metadata, Viewport } from 'next';
import { Libre_Caslon_Text, Manrope } from 'next/font/google';
import './globals.css';
import Script from 'next/script';
import { AppShell } from '@/components/layout/AppShell';

const caslon = Libre_Caslon_Text({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-caslon',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
});

export const metadata: Metadata = {
  title: 'GardZen — Cultivating Stillness',
  description:
    'Your mindful garden companion — track, tend, and grow with calm intention.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'GardZen',
  },
};

export const viewport: Viewport = {
  themeColor: '#1B4332',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${caslon.variable} ${manrope.variable}`}>
      <body className="font-sans">
        <AppShell>{children}</AppShell>
        <Script id="sw-reg" strategy="afterInteractive">{`
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js');
          }
        `}</Script>
      </body>
    </html>
  );
}
