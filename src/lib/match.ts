/* Job match: which words of a pasted advert the CV has, where, and where to add the missing ones. */
import type { Resume } from './model';

const STOP = new Set(
  `the and for with you our are will that this have from your work team about they them who was not but all can his her has been
  job role join looking offer required requirements experience years skills ability good strong knowledge nice plus least more
  also other such well including within across their what when where which would should must may into over than then
  oraz lub dla nie jest się przez jako jak tym praca pracy pracę nasz nasze naszej będziesz twoje twoja twoich masz znasz umiesz chcesz
  poszukujemy oferujemy wymagania oczekiwania zadania oferta stanowisko firma firmy mile widziane umiejętność umiejętności
  znajomość doświadczenie lat rok roku przy pod nad aby być czy też które który która jeśli zakres obowiązków osoby osoba
  bardzo dobra dobry mamy nami nas was ich jej jego`.split(/\s+/),
);

export type Where = 'title' | 'summary' | 'experience' | 'education' | 'projects' | 'skills' | 'languages' | 'custom';
export type Keyword = { word: string; count: number; where: Where[]; suggest: Where };

const normalise = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}+#.]+/gu, ' ');

const words = (text: string) =>
  normalise(text).split(' ').map((w) => w.replace(/^\.+|\.+$/g, '')).filter(Boolean);

/* Polish declines every noun, so long words match on their stem. */
const stem = (word: string) => (word.length > 5 && /^\p{L}+$/u.test(word) ? word.slice(0, Math.max(5, word.length - 3)) : word);

export function extractKeywords(advert: string, limit = 24): { word: string; count: number }[] {
  const found = new Map<string, { word: string; count: number }>();
  for (const word of words(advert)) {
    if ((word.length < 3 && !/^(c#|go|r|qa|ux|ui|hr)$/.test(word)) || STOP.has(word) || /^\d+$/.test(word)) continue;
    const key = stem(word);
    const item = found.get(key);
    if (item) item.count++;
    else found.set(key, { word, count: 1 });
  }
  return [...found.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

function parts(resume: Resume): [Where, string][] {
  return [
    ['title', resume.contact.jobTitle],
    ['summary', resume.summary],
    ['experience', resume.experience.map((e) => `${e.role} ${e.company} ${e.description}`).join(' ')],
    ['education', resume.education.map((e) => `${e.course} ${e.school} ${e.description}`).join(' ')],
    ['projects', resume.projects.map((e) => `${e.name} ${e.description}`).join(' ')],
    ['skills', resume.skills.map((e) => e.name).join(' ')],
    ['languages', resume.languages.map((e) => `${e.name} ${e.level}`).join(' ')],
    ['custom', resume.custom.map((c) => `${c.title} ${c.body}`).join(' ')],
  ];
}

export function matchAdvert(resume: Resume, advert: string): { found: Keyword[]; missing: Keyword[]; score: number } {
  const sections = parts(resume).map(([where, text]) => [where, words(text)] as const);
  const all = extractKeywords(advert).map(({ word, count }): Keyword => {
    const key = stem(word);
    const where = sections
      .filter(([, list]) => list.some((w) => (key === word ? w === word : w.startsWith(key))))
      .map(([name]) => name);
    const verbLike = /(ing|ować|anie|enie)$/.test(word);
    return { word, count, where, suggest: verbLike ? 'experience' : 'skills' };
  });
  const found = all.filter((k) => k.where.length);
  return { found, missing: all.filter((k) => !k.where.length), score: all.length ? Math.round((found.length / all.length) * 100) : 0 };
}
