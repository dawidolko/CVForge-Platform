/* All example CVs and the lookup helpers used by the pages and the builder. */
import type { Locale } from '@/lib/model';
import { EXAMPLES_A } from './examples-a';
import { EXAMPLES_B } from './examples-b';
import { EXAMPLES_C } from './examples-c';

export const EXAMPLES = [...EXAMPLES_A, ...EXAMPLES_B, ...EXAMPLES_C];

export const findExample = (lang: Locale, slug: string) => EXAMPLES.find((e) => e[lang].slug === slug);

export { templateSettings } from '@/lib/templates';
