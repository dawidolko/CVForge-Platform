/* The builder app (en). */
import { EditorApp } from '@/components/editor/EditorApp';
import { BUILDER_META } from '@/content/builder';
import { pageMeta } from '@/lib/meta';
import { JsonLd } from '@/components/Page';
import { ROUTES, SITE } from '@/lib/routes';

export const metadata = pageMeta({ lang: 'en', paths: ROUTES.builder, og: 'builder', ...BUILDER_META.en });

export default function Page() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'CVForge', url: SITE + '/builder/', applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: 'en', offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' } }} />
      <EditorApp lang="en" />
    </>
  );
}
