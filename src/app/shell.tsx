/* The <html> document shared by the English and Polish root layouts. */
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CONTENT_SECURITY_POLICY } from './csp';
import { THEME_INIT_SCRIPT } from '@/components/ThemeToggle';
import type { Locale } from '@/lib/model';
import { SITE } from '@/lib/routes';

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE),
  authors: [{ name: 'Dawid Olko', url: 'https://dawidolko.pl' }],
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' },
  robots: { index: true, follow: true },
  referrer: 'strict-origin-when-cross-origin',
};

export const rootViewport: Viewport = { themeColor: '#141110' };

export function Document({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  const ext = 'latin';
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        <link rel="preload" href={`/fonts/shoulders-${ext}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={`/fonts/archivo-${ext}.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        {lang === 'pl' && <link rel="preload" href="/fonts/shoulders-latin-ext.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
        {/* Plain files from public/, shared with other sites; linked so their scripts do not add them late. */}
        {/* eslint-disable @next/next/no-css-tags */}
        <link rel="stylesheet" href="/support/support-button.css" />
        <link rel="stylesheet" href="/a11y/a11y-panel.css" />
        {/* eslint-enable @next/next/no-css-tags */}
        <script src="/a11y/a11y-panel.js" data-accent="#a93c07" defer></script>
        <link rel="manifest" href={lang === 'pl' ? '/pl/site.webmanifest' : '/site.webmanifest'} />
        <script src="/pwa.js" defer></script>
        <script src="/support/support-button.js" defer></script>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
