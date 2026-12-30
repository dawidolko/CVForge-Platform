/* Every public address of the site in both languages. */
import type { GalleryId, Locale, TemplateId } from './model';

export const SITE = 'https://cvforge.dawidolko.pl';

const PL_TEMPLATE: Record<GalleryId, string> = {
  classic: 'klasyczny', minimal: 'minimalistyczny', executive: 'dyrektorski', gazette: 'gazetowy', modern: 'nowoczesny', timeline: 'os-czasu', ledger: 'ksiegowy', slate: 'grafitowy',
  portrait: 'portretowy', passport: 'ze-zdjeciem', profile: 'wizytowka', gallery: 'okragle-zdjecie', sidebar: 'z-panelem', atlas: 'atlas', nordic: 'nordycki', quarter: 'narozny', monogram: 'monogram',
  foundry: 'odlewnia', signal: 'sygnal', frame: 'w-ramce', scholar: 'naukowy', faculty: 'uczelniany', compact: 'zwarty', plain: 'prosty-ats', office: 'biurowy',
};

export const templateSlug = (lang: Locale, id: TemplateId) => (lang === 'pl' && id !== 'own' ? PL_TEMPLATE[id] : id);

export const ROUTES = {
  home: { en: '/', pl: '/pl/' },
  builder: { en: '/builder/', pl: '/pl/kreator/' },
  checker: { en: '/cv-checker/', pl: '/pl/sprawdz-cv/' },
  templates: { en: '/templates/', pl: '/pl/szablony/' },
  examples: { en: '/examples/', pl: '/pl/przyklady-cv/' },
  guides: { en: '/guides/', pl: '/pl/poradniki/' },
} satisfies Record<string, Record<Locale, string>>;

export const otherLang = (lang: Locale): Locale => (lang === 'en' ? 'pl' : 'en');
