/* Checks one bullet point locally and offers patterns to fill in; it never writes facts for you. */
import type { Locale } from './model';

const EN_VERBS = new Set(
  'achieved added advised analysed analyzed arranged assembled assisted audited automated booked built calculated checked cleaned closed coached collected completed configured consulted controlled coordinated created cut decreased delivered designed developed diagnosed dispatched documented drove edited eliminated established evaluated expanded fixed forecast founded generated grew guided handled headed helped implemented improved increased initiated installed inspected introduced invoiced issued kept launched led loaded looked maintained managed measured mentored merged migrated modernised modernized monitored negotiated opened operated optimised optimized ordered organised organized oversaw owned packed performed picked planned prepared presented processed produced programmed promoted raised ran reached received reconciled recorded recruited reduced refactored repaired replaced reported resolved restructured reviewed rewrote saved scaled scheduled secured served set settled shipped simplified sold solved sorted started streamlined supervised supported tested tracked trained transformed translated updated upgraded welcomed wired won wrote rebuilt recovered renegotiated reorganised reorganized cared served moved kept signed showed taught flagged unloaded answered shortened run train maintain coordinate lead manage design build deliver handle prepare teach support check complete care mentor serve'.split(' '),
);

const EN_BASE = new Set('build buy choose cut do draw drive find get give grow hold keep lead make meet oversee pay run sell send serve set speak spend stand take teach win write handle settle fill look carry check work'.split(' '));

/* Polish past tense in the first person, or a verbal noun that opens a duty ("Obsługa"). */
const PL_PAST = /(łem|łam|łom|łyśmy|liśmy)$/;
const PL_PRESENT = /^(prowadzę|obsługuję|tworzę|buduję|rozwijam|wdrażam|projektuję|odpowiadam|zarządzam|przygotowuję|wykonuję|uczę|planuję|organizuję|nadzoruję|dbam|kontroluję|analizuję|programuję|testuję|szkolę|sprzedaję|koordynuję|montuję|naprawiam|serwisuję|pakuję|kompletuję|rozliczam|księguję|doradzam|sporządzam|podaję|przyjmuję|jeżdżę|dostarczam|utrzymuję|optymalizuję)$/;

export function startsWithVerb(line: string, lang: Locale): boolean {
  const first = line.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^\p{L}]/gu, '') ?? '';
  if (!first) return false;
  if (lang === 'pl') return PL_PAST.test(first) || PL_PRESENT.test(first) || EN_VERBS.has(first);
  // Present forms of the same verbs: plan, plans, manage, manages.
  const base = first.replace(/(?<=ch|sh|ss)es$|(?<!s)s$/, '');
  return EN_VERBS.has(first) || EN_BASE.has(base) || [`${base}ed`, `${base}d`, `${base}${base.at(-1)}ed`, `${base.slice(0, -1)}ied`].some((w) => EN_VERBS.has(w));
}

export type LineIssue = 'verb' | 'number' | 'long' | 'short' | 'placeholder';

export const hasPlaceholder = (text: string) => /\[[^\]\n]{1,40}\]/.test(text);

export function coachLine(line: string, lang: Locale): LineIssue[] {
  const text = line.trim();
  const issues: LineIssue[] = [];
  if (hasPlaceholder(text)) issues.push('placeholder');
  if (!startsWithVerb(text, lang)) issues.push('verb');
  if (!/\d/.test(text)) issues.push('number');
  const words = text.split(/\s+/).length;
  if (words > 26 || text.length > 170) issues.push('long');
  else if (words < 4) issues.push('short');
  return issues;
}

export const PATTERNS: Record<Locale, string[]> = {
  en: [
    'Reduced [what] by [number]% by [how]',
    'Handled [number] [customers / orders / cases] a day with [result]',
    'Built [what] used by [who], which [effect]',
    'Trained [number] new [colleagues] in [subject]',
    'Led [number]-person [team] that delivered [what] in [time]',
  ],
  pl: [
    'Skróciłem/am [co] o [liczba]% dzięki [sposób]',
    'Obsługiwałem/am [liczba] [klientów / zamówień / spraw] dziennie z [wynik]',
    'Stworzyłem/am [co], z czego korzysta [kto], co dało [efekt]',
    'Przeszkoliłem/am [liczba] nowych [pracowników] z [temat]',
    'Prowadziłem/am [liczba]-osobowy [zespół], który dostarczył [co] w [czas]',
  ],
};
