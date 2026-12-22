/* The builder app (pl). */
import { BuilderApp } from '@/components/builder/BuilderApp';
import { BUILDER_META } from '@/content/builder';
import { pageMeta } from '@/lib/meta';
import { JsonLd } from '@/components/Page';
import { ROUTES, SITE } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'pl', paths: ROUTES.builder, og: 'builder', ...BUILDER_META.pl });

export default function Page() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'CVForge', url: SITE + '/pl/kreator/', applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: 'pl', offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' } }} />
      <BuilderApp lang="pl" />
    </>
  );
}
