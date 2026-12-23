/* The CV check page (pl). */
import { CheckerPage } from '@/components/CheckerPage';
import { SITE_COPY } from '@/content/site';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'pl', paths: ROUTES.checker, og: 'checker', title: SITE_COPY.pl.check.title, description: SITE_COPY.pl.check.description });

export default function CheckPage() {
  return <CheckerPage lang="pl" />;
}
