/* Template gallery (en). */
import { TemplatesIndex } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'en', paths: ROUTES.templates, og: 'templates', title: PAGE_COPY.en.templates.title, description: PAGE_COPY.en.templates.description });

export default function Page() {
  return <TemplatesIndex lang="en" />;
}
