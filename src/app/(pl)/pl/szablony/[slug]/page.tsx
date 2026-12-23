/* One template (pl). */
import { TemplatePage, templatePaths } from '@/components/pages';
import { PAGE_COPY } from '@/content/pages';
import { pageMeta } from '@/lib/meta';
import { templateSlug } from '@/lib/routes';
import { TEMPLATES } from '@/lib/templates';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => TEMPLATES.find((t) => templateSlug('pl', t.id) === slug)!;

export const dynamicParams = false;
export const generateStaticParams = () => TEMPLATES.map((t) => ({ slug: templateSlug('pl', t.id) }));

export async function generateMetadata({ params }: Props) {
  const info = find((await params).slug);
  const copy = PAGE_COPY.pl.templates;
  return pageMeta({ lang: 'pl', paths: templatePaths(info.id), og: `template-${info.id}`, title: copy.oneTitle.replace(':name', info.name.pl), description: info.blurb.pl });
}

export default async function Page({ params }: Props) {
  return <TemplatePage lang="pl" id={find((await params).slug).id} />;
}
