/* Per-page metadata: title, description, canonical, hreflang pair and share picture. */
import type { Metadata } from 'next';
import type { Locale } from './model';
import { SITE } from './routes';

export function pageMeta({ lang, paths, title, description, og }: {
  lang: Locale;
  paths: Record<Locale, string>;
  title: string;
  description: string;
  /** File name in public/og without the language suffix. */
  og: string;
}): Metadata {
  const url = SITE + paths[lang];
  const image = { url: `${SITE}/og/${og}-${lang}.jpg`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: { en: SITE + paths.en, pl: SITE + paths.pl, 'x-default': SITE + paths.en } },
    openGraph: { type: 'website', siteName: 'CVForge', locale: lang === 'pl' ? 'pl_PL' : 'en_GB', url, title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
