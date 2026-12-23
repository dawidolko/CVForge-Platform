/* Bare sheet used by scripts/render-images.mjs to photograph templates and examples; not indexed. */
import { RenderSheet } from '@/components/RenderSheet';

export const metadata = { title: 'Render', robots: { index: false, follow: false } };

export default function Page() {
  return <RenderSheet />;
}
