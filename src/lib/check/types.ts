/* Shapes shared by the rules of the CV check, the screens showing them and the tests. */
import type { Entry, Locale, Resume, Section, Settings } from '../model';
import type { Path } from '../ops';

export const AREAS = ['machine', 'complete', 'experience', 'language', 'form', 'privacy'] as const;
export type Area = (typeof AREAS)[number];
/** high: may cost the interview; mid: worth fixing; low: polish. */
export type Severity = 'high' | 'mid' | 'low';
export type Fix = {
  /** The new wording, shown before it is applied. */
  after?: string; resume?: (r: Resume) => Resume; settings?: Partial<Settings>;
};
export type Hit = { path?: Path; text?: string; note?: string; fix?: Fix };
export type Finding = Hit & { id: string; rule: string; area: Area; severity: Severity };
export type Text = { path: Path; value: string; kind: 'summary' | 'bullet' | 'note'; entry?: Entry };
export type Context = {
  r: Resume; s: Settings; lang: Locale; pages: number; now: { year: number; month: number };
  sections: Section[]; jobs: Entry[]; jobSection?: Section; texts: Text[]; bullets: Text[]; all: string; words: number;
};
export type Rule = { id: string; area: Area; severity: Severity; only?: Locale; run: (c: Context) => Hit[] };
