/* The 404 page, in both languages. */
import type { Metadata } from 'next';
import './globals.css';
import { CONTENT_SECURITY_POLICY } from './csp';
import { THEME_INIT_SCRIPT } from '@/components/ThemeToggle';

export const metadata: Metadata = {
  title: 'Page not found | CVForge',
  description: 'This address does not exist on CVForge. Go back to the home page, the builder or the Polish version of the site.',
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script src="/a11y/a11y-panel.js" data-accent="#0e6b54" defer></script>
      </head>
      <body>
        <main id="main-content" className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-16 text-center">
          <h1 className="text-4xl">Page not found</h1>
          <p className="mt-4 max-w-md text-lg">The address may be mistyped, or the page may have moved.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/" className="btn primary s44">Home page</a>
            <a href="/builder/" className="btn s44">Open the builder</a>
            <a href="/pl/" lang="pl" hrefLang="pl" className="btn s44">Strona po polsku</a>
          </div>
        </main>
      </body>
    </html>
  );
}
