/* One template (en). */
import { TemplatePage, templatePaths } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { templateSlug } from '@/lib/routes';
import { TEMPLATES } from '@/lib/templates';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => TEMPLATES.find((t) => templateSlug('en', t.id) === slug)!;

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATES.map((t) => ({ slug: templateSlug('en', t.id) }));

export async function generateMetadata({ params }: Props) {
  const info = find((await params).slug);
  const copy = PAGE_COPY.en.templates;
  return pageMeta({ lang: 'en', paths: templatePaths(info.id), og: `template-${info.id}`, title: copy.oneTitle.replace(':name', info.name.en), description: info.blurb.en });
}

export default async function Page({ params }: Props) {
  return <TemplatePage lang="en" id={find((await params).slug).id} />;
}
