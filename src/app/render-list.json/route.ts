/* The templates and example CVs to photograph, read by scripts/render-images.mjs. */
import { EXAMPLES } from '@/content/examples';
import { TEMPLATES } from '@/lib/templates';

export const dynamic = 'force-static';

export function GET() {
  return Response.json({ templates: TEMPLATES.map((t) => t.id), examples: EXAMPLES.map((e) => e.id) });
}
