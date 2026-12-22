/* Example CVs (pl). */
import { ExamplesIndex } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'pl', paths: ROUTES.examples, og: 'examples', title: PAGE_COPY.pl.examples.title, description: PAGE_COPY.pl.examples.description });

export default function Page() {
  return <ExamplesIndex lang="pl" />;
}
