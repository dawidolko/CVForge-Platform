/* Template gallery (pl). */
import { TemplatesIndex } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'pl', paths: ROUTES.templates, og: 'templates', title: PAGE_COPY.pl.templates.title, description: PAGE_COPY.pl.templates.description });

export default function Page() {
  return <TemplatesIndex lang="pl" />;
}
