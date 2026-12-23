/* sitemap.xml: every public page with its language pair. */
import type { MetadataRoute } from 'next';
import { examplePaths, guidePaths, templatePaths } from '@/components/pages';
import { EXAMPLES } from '@/content/examples';
import { GUIDES } from '@/content/guides';
import { ROUTES, SITE } from '@/lib/routes';
import { TEMPLATES } from '@/lib/templates';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = process.env.SITE_LASTMOD ?? '2026-12-23';
  const pairs = [
    ...Object.values(ROUTES),
    ...TEMPLATES.map((t) => templatePaths(t.id)),
    ...EXAMPLES.map((e) => examplePaths(e.id)),
    ...GUIDES.map((g) => guidePaths(g.id)),
  ];
  return pairs.flatMap((paths) => {
    const languages = { en: SITE + paths.en, pl: SITE + paths.pl, 'x-default': SITE + paths.en };
    return [paths.en, paths.pl].map((path) => ({ url: SITE + path, lastModified, alternates: { languages } }));
  });
}
