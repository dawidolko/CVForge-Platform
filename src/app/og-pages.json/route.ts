/* The list of share pictures to draw, read by scripts/render-images.mjs. */
import { EXAMPLES } from '@/content/examples';
import { GUIDES } from '@/content/guides';
import { PAGE_COPY } from '@/content/pages';
import { SITE_COPY } from '@/content/site';
import { TEMPLATES } from '@/lib/templates';

export const dynamic = 'force-static';

export function GET() {
  const list = (['en', 'pl'] as const).flatMap((lang) => {
    const three = (...ids: string[]) => ids.map((id) => `${id}-${lang}`);
    return [
      { file: `home-${lang}`, title: SITE_COPY[lang].hero.h1, sheets: three('classic', 'sidebar', 'foundry') },
      { file: `builder-${lang}`, title: lang === 'pl' ? 'Kreator CV online' : 'Online CV builder', sheets: three('sidebar', 'classic', 'modern') },
      { file: `checker-${lang}`, title: SITE_COPY[lang].check.h1, sheets: three('plain', 'office', 'classic') },
      { file: `templates-${lang}`, title: PAGE_COPY[lang].templates.h1, sheets: three('modern', 'gazette', 'monogram') },
      { file: `examples-${lang}`, title: PAGE_COPY[lang].examples.h1, sheets: three('example-nurse', 'example-driver', 'example-teacher') },
      { file: `guides-${lang}`, title: PAGE_COPY[lang].guides.h1, sheets: three('minimal', 'ledger', 'classic') },
      ...TEMPLATES.map((t) => ({ file: `template-${t.id}-${lang}`, title: PAGE_COPY[lang].templates.one.replace(':name', t.name[lang]), sheets: three(t.id) })),
      ...EXAMPLES.map((e) => ({ file: `example-${e.id}-${lang}`, title: e[lang].title, sheets: three(`example-${e.id}`) })),
      ...GUIDES.map((g) => ({ file: `guide-${g.id}-${lang}`, title: g[lang].h1, sheets: three(g.picture ?? 'classic') })),
    ];
  });
  return Response.json({ list, templates: TEMPLATES.map((t) => t.id), examples: EXAMPLES.map((e) => e.id) });
}
