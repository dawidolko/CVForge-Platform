/* All example CVs and the lookup helpers used by the pages and the builder. */
import type { Locale, Settings } from '@/lib/model';
import { DEFAULT_SETTINGS } from '@/lib/model';
import { templateInfo } from '@/lib/templates';
import type { TemplateId } from '@/lib/model';
import { EXAMPLES_A } from './examples-a';
import { EXAMPLES_B } from './examples-b';

export const EXAMPLES = [...EXAMPLES_A, ...EXAMPLES_B];

export const findExample = (lang: Locale, slug: string) => EXAMPLES.find((e) => e[lang].slug === slug);

/** A template with its own colour and font pair, as shown in pictures and applied on choice. */
export function templateSettings(id: TemplateId, base: Settings = DEFAULT_SETTINGS): Settings {
  const info = templateInfo(id);
  return { ...base, template: id, accent: info.accent, fontPair: info.fontPair };
}
