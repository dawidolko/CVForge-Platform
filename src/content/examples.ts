/* All example CVs and the lookup helpers used by the pages and the builder. */
import type { Locale } from '@/lib/model';
import { toResume, type Example } from './person';
import { EXAMPLES_A } from './examples-a';
import { EXAMPLES_B } from './examples-b';
import { EXAMPLES_C } from './examples-c';

export const EXAMPLES = [...EXAMPLES_A, ...EXAMPLES_B, ...EXAMPLES_C];

/** Trades where a photo is usual show a photograph from public/portraits. */
const PHOTOS: Record<string, string> = { cook: 'd', hairdresser: 'c', receptionist: 'a' };
export const exampleResume = (e: Example, lang: Locale) => toResume(e[lang].person, lang, PHOTOS[e.id] ? `/portraits/${PHOTOS[e.id]}.jpg` : '');

export const findExample = (lang: Locale, slug: string) => EXAMPLES.find((e) => e[lang].slug === slug);

export { templateSettings } from '@/lib/templates';
