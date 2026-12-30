/* Lines to start from, by trade. They are patterns: every figure stands in square brackets until the person puts a true one in,
   and the check reports the brackets that were left.
   blank: Takes a worked example and turns its figures into gaps. */
import type { Locale } from './model';
import { PATTERNS } from './coach';
import { TRADES } from '@/content/trades';

export const blank = (line: string, lang: Locale) => line.replace(/\d+(?:[ .,]\d+)*/g, lang === 'pl' ? '[liczba]' : '[number]').replace(/(\[(?:liczba|number)\])(?:\s*[–-]\s*\1)+/g, '$1');

const SUMMARIES: Record<Locale, string[]> = {
  en: [
    '[Job title] with [number] years in [field]. Strongest in [skill 1] and [skill 2]. In the last job [result with a figure]. Looking for a role with [what matters to you].',
    '[Job title] who [what you do every day] for [kind of clients]. Known for [trait shown by a fact]. Holds [certificate or licence] and works in [languages].',
    'Changing from [former field] to [new field]. Finished [course] and completed [number] projects, among them [project]. Brings [skill from the former job] from earlier work.',
    'Student of [subject], [year] year. Knows [tools] from [project or society]. Available [number] hours a week from [date].',
    'Leads a team of [number] and answers for [area]. In [time] brought [measure] from [value] to [value]. Next step: [goal].',
  ],
  pl: [
    '[Stanowisko], [liczba] lat w branży [branża]. Najmocniejsze strony: [umiejętność 1] i [umiejętność 2]. W ostatniej pracy [efekt z liczbą]. Szukam roli, w której [co jest dla Ciebie ważne].',
    '[Stanowisko]. Na co dzień [co robisz] dla [rodzaj klientów]. Potwierdzone: [cecha poparta faktem]. Uprawnienia: [certyfikat lub prawo jazdy], języki: [języki].',
    'Przechodzę z branży [poprzednia] do [nowa]. Za mną [kurs] i [liczba] projektów, w tym [projekt]. Z poprzedniej pracy wnoszę [umiejętność].',
    'Studia: [kierunek], [rok] rok. Znam [narzędzia] z [projekt lub koło naukowe]. Dyspozycyjność: [liczba] godzin tygodniowo od [data].',
    'Kieruję zespołem [liczba] osób i odpowiadam za [obszar]. W [czas] wskaźnik [miara] zmienił się z [wartość] na [wartość]. Następny krok: [cel].',
  ],
};
export type Ideas = { summaries: string[]; points: string[]; skills: string[] };
export function ideas(trade: string, lang: Locale): Ideas {
  const t = TRADES[lang][trade];
  return { summaries: SUMMARIES[lang], points: [...(t?.pairs.map(([, better]) => blank(better, lang)) ?? []), ...PATTERNS[lang]], skills: t?.words ?? [] };
}
export const addLine = (text: string, line: string) => (text.trim() ? `${text.replace(/\s+$/, '')}\n${line}` : line);
