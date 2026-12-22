/* Landing page (pl). */
import { Landing } from '@/components/Landing';
import { SITE_COPY } from '@/content/site';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'pl', paths: ROUTES.home, og: 'home', ...SITE_COPY.pl.meta });

export default function Home() {
  return <Landing lang="pl" />;
}
