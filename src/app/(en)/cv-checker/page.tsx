/* The CV check page (en). */
import { CheckerPage } from '@/components/CheckerPage';
import { SITE_COPY } from '@/content/site';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'en', paths: ROUTES.checker, og: 'checker', title: SITE_COPY.en.check.title, description: SITE_COPY.en.check.description });

export default function CheckPage() {
  return <CheckerPage lang="en" />;
}
