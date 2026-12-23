/* One example CV (pl). */
import { ExamplePage, examplePaths, findExample } from '@/components/pages';
import { EXAMPLES } from '@/content/examples';
import { pageMeta } from '@/lib/meta';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => EXAMPLES.map((e) => ({ slug: e.pl.slug }));

export async function generateMetadata({ params }: Props) {
  const example = findExample('pl', (await params).slug)!;
  const { title, description } = example.pl;
  return pageMeta({ lang: 'pl', paths: examplePaths(example.id), og: `example-${example.id}`, title: title.length > 49 ? title : `${title} | CVForge`, description });
}

export default async function Page({ params }: Props) {
  return <ExamplePage lang="pl" slug={(await params).slug} />;
}
