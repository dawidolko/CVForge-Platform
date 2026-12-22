/* Frame of every content page: skip link, header, main, footer and JSON-LD. */
import type { Locale } from '@/lib/model';
import { otherLang, ROUTES, SITE } from '@/lib/routes';
import { SITE_COPY } from '@/content/site';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function breadcrumbs(lang: Locale, trail: [name: string, path: string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [[SITE_COPY[lang].home, ROUTES.home[lang]], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: SITE + path,
    })),
  };
}

export function Page({ lang, paths, children }: { lang: Locale; paths: Record<Locale, string>; children: React.ReactNode }) {
  const other = paths[otherLang(lang)];
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:bg-saffron focus:px-4 focus:py-2 focus:text-on-saffron">
        {SITE_COPY[lang].skip}
      </a>
      <SiteHeader lang={lang} otherPath={other} />
      <main id="main-content">{children}</main>
      <SiteFooter lang={lang} otherPath={other} />
    </>
  );
}

export function Crumbs({ lang, trail }: { lang: Locale; trail: [string, string][] }) {
  const all: [string, string][] = [[SITE_COPY[lang].home, ROUTES.home[lang]], ...trail];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-3">
      <ol className="flex flex-wrap items-center gap-x-2">
        {all.map(([name, path], i) => (
          <li key={path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === all.length - 1 ? <span aria-current="page">{name}</span> : <a href={path} className="inline-flex min-h-8 items-center underline underline-offset-4 pointer-coarse:min-h-11">{name}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
