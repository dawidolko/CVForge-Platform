/* The entries of the navigation and the footer, built from the same lists as the pages. */
import type { Locale } from '@/lib/model';
import { ROUTES, templateSlug } from '@/lib/routes';
import { GROUP_NAMES, GROUPS, TEMPLATES } from '@/lib/templates';
import type { NavGroup, NavLink } from '@/components/SiteHeader';
import { EXAMPLES } from './examples';
import { GUIDES } from './guides';
import { SITE_COPY } from './site';
import { FIELD_NAMES, FIELD_TRADES, FIELDS } from './trades';

const HINTS: Record<Locale, [id: string, hint: string][]> = {
  en: [['passport', 'Photo like on a document, dates in a column'], ['classic', 'One column every recruiter knows'], ['sidebar', 'Contact and skills beside the story'], ['modern', 'A colour band with your name'], ['plain', 'For online forms and long careers'], ['executive', 'Garamond between fine lines'], ['profile', 'Large photo and a short introduction'], ['scholar', 'Publications, grants and teaching']],
  pl: [['passport', 'Zdjęcie jak do dokumentu, daty w kolumnie'], ['classic', 'Jedna kolumna, którą zna każdy rekruter'], ['sidebar', 'Kontakt i umiejętności obok historii'], ['modern', 'Kolorowy pas z nazwiskiem'], ['plain', 'Do formularzy i długiej kariery'], ['executive', 'Garamond między cienkimi liniami'], ['profile', 'Duże zdjęcie i krótkie wprowadzenie'], ['scholar', 'Publikacje, granty i dydaktyka']],
};

export function navigation(lang: Locale): { groups: NavGroup[]; direct: NavLink[] } {
  const t = SITE_COPY[lang];
  const example = (id: string): NavLink => { const x = EXAMPLES.find((e) => e.id === id)!; return { href: `${ROUTES.examples[lang]}${x[lang].slug}/`, label: x[lang].job }; };
  return {
    groups: [
      {
        id: 'templates', label: t.templates, href: ROUTES.templates[lang], all: t.allTemplates, wide: true,
        links: HINTS[lang].map(([id, hint]) => { const x = TEMPLATES.find((y) => y.id === id)!; return { href: `${ROUTES.templates[lang]}${templateSlug(lang, x.id)}/`, label: x.name[lang], hint, img: `/renders/${x.id}-${lang}-n.webp` }; }),
        more: GROUPS.map((g) => ({ href: `${ROUTES.templates[lang]}#${g}`, label: GROUP_NAMES[lang][g] })),
      },
      { id: 'examples', label: t.examples, href: ROUTES.examples[lang], all: t.allExamples, wide: true, links: [], columns: FIELDS.map((f) => ({ title: FIELD_NAMES[lang][f], links: FIELD_TRADES[f].map(example) })) },
      { id: 'guides', label: t.guides, href: ROUTES.guides[lang], all: t.allGuides, links: GUIDES.map((x) => ({ href: `${ROUTES.guides[lang]}${x[lang].slug}/`, label: x[lang].name })) },
    ],
    direct: [{ href: ROUTES.checker[lang], label: t.checker }],
  };
}
