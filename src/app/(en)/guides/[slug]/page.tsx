/* One guide (en). */
import { GuidePage, guidePaths } from '@/components/pages';
import { GUIDES, findGuide } from '@/content/guides';
import { pageMeta } from '@/lib/meta';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.en.slug }));

export async function generateMetadata({ params }: Props) {
  const guide = findGuide('en', (await params).slug)!;
  const { title, description } = guide.en;
  return pageMeta({ lang: 'en', paths: guidePaths(guide.id), og: `guide-${guide.id}`, title, description });
}

export default async function Page({ params }: Props) {
  return <GuidePage lang="en" slug={(await params).slug} />;
}
