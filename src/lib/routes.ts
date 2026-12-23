/* Every public address of the site in both languages. */
import type { Locale, TemplateId } from './model';

export const SITE = 'https://cvforge.dawidolko.pl';

const PL_TEMPLATE: Record<TemplateId, string> = {
  classic: 'klasyczny', sidebar: 'z-panelem', minimal: 'minimalistyczny', timeline: 'os-czasu', compact: 'zwarty',
  modern: 'nowoczesny', gazette: 'gazetowy', ledger: 'ksiegowy', monogram: 'monogram', foundry: 'odlewnia',
};

export const templateSlug = (lang: Locale, id: TemplateId) => (lang === 'pl' ? PL_TEMPLATE[id] : id);

export const ROUTES = {
  home: { en: '/', pl: '/pl/' },
  builder: { en: '/builder/', pl: '/pl/kreator/' },
  templates: { en: '/templates/', pl: '/pl/szablony/' },
  examples: { en: '/examples/', pl: '/pl/przyklady-cv/' },
  guides: { en: '/guides/', pl: '/pl/poradniki/' },
} satisfies Record<string, Record<Locale, string>>;

export const otherLang = (lang: Locale): Locale => (lang === 'en' ? 'pl' : 'en');
