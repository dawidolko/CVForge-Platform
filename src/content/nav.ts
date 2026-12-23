/* The entries of the navigation and the footer, built from the same lists as the pages. */
import type { Locale } from '@/lib/model';
import { ROUTES, templateSlug } from '@/lib/routes';
import { TEMPLATES } from '@/lib/templates';
import type { NavGroup, NavLink } from '@/components/SiteHeader';
import { EXAMPLES } from './examples';
import { GUIDES } from './guides';
import { SITE_COPY } from './site';

export function navigation(lang: Locale): { groups: NavGroup[]; direct: NavLink[] } {
  const t = SITE_COPY[lang];
  const pick = (ids: string[]) => ids.map((id) => TEMPLATES.find((x) => x.id === id)!);
  return {
    groups: [
      { id: 'templates', label: t.templates, href: ROUTES.templates[lang], all: t.allTemplates, wide: true, links: pick(['passport', 'classic', 'sidebar', 'modern', 'plain', 'executive', 'profile', 'scholar']).map((x) => ({ href: `${ROUTES.templates[lang]}${templateSlug(lang, x.id)}/`, label: x.name[lang], hint: x.best[lang].split(/[,.]/)[0], img: `/renders/${x.id}-${lang}-s.webp` })) },
      { id: 'examples', label: t.examples, href: ROUTES.examples[lang], all: t.allExamples, wide: true, links: EXAMPLES.slice(0, 24).map((x) => ({ href: `${ROUTES.examples[lang]}${x[lang].slug}/`, label: x[lang].job })) },
      { id: 'guides', label: t.guides, href: ROUTES.guides[lang], all: t.allGuides, links: GUIDES.map((x) => ({ href: `${ROUTES.guides[lang]}${x[lang].slug}/`, label: x[lang].name })) },
    ],
    direct: [{ href: ROUTES.checker[lang], label: t.checker }],
  };
}
