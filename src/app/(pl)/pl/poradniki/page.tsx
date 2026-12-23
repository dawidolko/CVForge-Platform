/* Guides (pl). */
import { GuidesIndex } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'pl', paths: ROUTES.guides, og: 'guides', title: PAGE_COPY.pl.guides.title, description: PAGE_COPY.pl.guides.description });

export default function Page() {
  return <GuidesIndex lang="pl" />;
}
