/* Frame of every content page: skip link, header, main, footer and JSON-LD.
   Faq: Questions as native disclosures, readable without scripts, with matching structured data. */
import type { Locale } from '@/lib/model';
import { otherLang, ROUTES, SITE } from '@/lib/routes';
import { SITE_COPY } from '@/content/site';
import { navigation } from '@/content/nav';
import { SiteHeader } from './SiteHeader';
import { Icon } from './ui/icons';
import './site.css';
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
      <a href="#main-content" className="skip">{SITE_COPY[lang].skip}</a>
      <SiteHeader lang={lang} otherPath={other} path={paths[lang]} builder={ROUTES.builder[lang]} {...navigation(lang)} />
      <main id="main-content">{children}</main>
      <SiteFooter lang={lang} otherPath={other} />
    </>
  );
}

export function Crumbs({ lang, trail }: { lang: Locale; trail: [string, string][] }) {
  const all: [string, string][] = [[SITE_COPY[lang].home, ROUTES.home[lang]], ...trail];
  return (
    <nav aria-label={lang === 'pl' ? 'Ścieżka' : 'Breadcrumb'} className="crumbs">
      <ol>{all.map(([name, path], i) => <li key={path}>{i === all.length - 1 ? <span aria-current="page">{name}</span> : <a href={path}>{name}</a>}</li>)}</ol>
    </nav>
  );
}

export function Faq({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section className="faq"><h2>{title}</h2>
      {items.map(([q, a]) => <details key={q}><summary>{q}<Icon name="down" /></summary><p>{a}</p></details>)}
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }} />
    </section>
  );
}
