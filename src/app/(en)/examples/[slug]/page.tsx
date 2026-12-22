/* One example CV (en). */
import { ExamplePage, examplePaths, findExample } from '@/components/pages';
import { EXAMPLES } from '@/content/examples';
import { pageMeta } from '@/lib/meta';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => EXAMPLES.map((e) => ({ slug: e.en.slug }));

export async function generateMetadata({ params }: Props) {
  const example = findExample('en', (await params).slug)!;
  const { title, description } = example.en;
  return pageMeta({ lang: 'en', paths: examplePaths(example.id), og: `example-${example.id}`, title: title.length > 49 ? title : `${title} | CVForge`, description });
}

export default async function Page({ params }: Props) {
  return <ExamplePage lang="en" slug={(await params).slug} />;
}
