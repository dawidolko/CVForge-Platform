/* The builder app (en). */
import { BuilderApp } from '@/components/builder/BuilderApp';
import { BUILDER_META } from '@/content/builder';
import { pageMeta } from '@/lib/meta';
import { ROUTES } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'en', paths: ROUTES.builder, og: 'builder', ...BUILDER_META.en });

export default function Page() {
  return <BuilderApp lang="en" />;
}
