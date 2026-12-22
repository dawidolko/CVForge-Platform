/* Example CVs (en). */
import { ExamplesIndex } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'en', paths: ROUTES.examples, og: 'examples', title: PAGE_COPY.en.examples.title, description: PAGE_COPY.en.examples.description });

export default function Page() {
  return <ExamplesIndex lang="en" />;
}
