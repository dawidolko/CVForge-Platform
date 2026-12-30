/* Recognises the sections in the text of an existing CV and keeps their order and the headings the writer used. Always shown for review.
   extras: Projects, courses, certificates and references are dated entries when they carry dates, else one entry a line.
   single: A certificate often has one date only: alone in its line it closes the entry, beside the title it opens one.
   CONTACT: A line that is only an e-mail address, a phone number or a profile belongs to the contact data wherever it stands.
   entries: A dated entry is a title line or two around a date range, then its description. When every date has exactly
   one bullet between it and the date before, the bullets open the entries. A mark beside the date ("grade 4.0") is a note, not a title.
   companyFirst: When a line with a legal form comes first, the section names the company before the position.
   plain: Headings are compared without accents, which a text read from a picture can lose.
   joinWrapped: In a bulleted list a line without a bullet goes on from the one above. */
import type { Entry } from './model';
import { emptyEntry, languageLevel } from './model';

export type Extra = 'projects' | 'courses' | 'certificates' | 'interests' | 'references';
export type Block = 'summary' | 'experience' | 'education' | 'skills' | 'languages' | Extra | 'other';
export type ParsedCv = {
  summary: string; experience: Entry[]; education: Entry[]; skills: Entry[]; languages: Entry[]; extras: Record<Extra, Entry[]>;
  heads: { block: Block; title: string }[]; companyFirst: boolean;
};

const HEADINGS: [Block, RegExp][] = [
  ['summary', /^(summary|profile|about( me)?|professional summary|podsumowanie( zawodowe)?|profil( zawodowy)?|o mnie)$/],
  ['experience', /^(experience|work experience|professional experience|employment( history)?|doświadczenie( zawodowe)?|historia zatrudnienia)$/],
  ['education', /^(education|wykształcenie|edukacja)$/],
  ['skills', /^(skills|key skills|technical skills|work skills|umiejętności|kompetencje)$/],
  ['languages', /^(languages|języki( obce)?|znajomość języków)$/],
  ['projects', /^((my |personal |selected )?projects|projekty( własne)?)$/],
  ['courses', /^(courses|training|courses and training|kursy|szkolenia|kursy i szkolenia|szkolenia i kursy)$/],
  ['certificates', /^(certificates|certifications|certyfikaty|certyfikaty i kursy|kursy i certyfikaty)$/],
  ['interests', /^(interests|hobbies|hobby|zainteresowania|zainteresowania i hobby)$/],
  ['references', /^(references|referencje)$/],
  ['other', /^(contact( details)?|kontakt|dane (kontaktowe|osobowe))$/],
];

const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|sty|lut|kwi|maj|cze|lip|sie|wrz|paź|lis|gru)\\p{L}*\\.?';
const DATE = `(?:(?:\\d{1,2}[./])?(?:19|20)\\d{2}|${MONTH}\\s+(?:19|20)\\d{2})`;
const PRESENT = '(?:present|now|current|still|obecnie|teraz|dziś|nadal)';
const RANGE = new RegExp(`(${DATE})\\s*(?:[-–—]|to|do)\\s*(${DATE}|${PRESENT})`, 'iu');

const ONE = new RegExp(`^(${DATE})$|^(${DATE})[\\s|]+(.+)$|^(.+?)[\\s,(|]+(${DATE})\\)?$`, 'iu');
const CONTACT = /^(?:[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\+?\d[\d ()-]{7,16}\d|(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/\S+)$/i;

const plain = (s: string) => s.replace(/ł/g, 'l').normalize('NFD').replace(/\p{M}/gu, '');
export const isDateLine = (line: string) => RANGE.test(line);
const PLAIN_HEADINGS = HEADINGS.map(([block, re]) => [block, new RegExp(plain(re.source))] as const);

export const headingOf = (line: string): Block | null => {
  const key = plain(line.toLowerCase().replace(/[:•|]/g, '').trim());
  return PLAIN_HEADINGS.find(([, re]) => re.test(key))?.[0] ?? null;
};

const BULLET = /^\s*[-•*·▪◦]\s*/;
const NOTE = /^(?:ocena|średnia|grade|gpa)\b/i;
const COMPANY = /\b(?:sp\. ?z ?o\. ?o|s\.a|ltd|inc|llc|gmbh|plc)\b/i;

const joinWrapped = (lines: string[]) => (lines.filter((l) => BULLET.test(l)).length < 2 ? lines
  : lines.reduce<string[]>((all, l) => (BULLET.test(l) || !all.length ? [...all, l] : [...all.slice(0, -1), `${all.at(-1)} ${l}`]), []));

function entries(lines: string[]) {
  const dated = lines.map((line) => RANGE.exec(line));
  const dates = dated.flatMap((m, i) => (m ? [i] : []));
  const openers = dates.map((at, n) => lines.map((_, i) => i).filter((i) => i > (dates[n - 1] ?? -1) && i < at && BULLET.test(lines[i])));
  const bulletOpens = openers.length > 0 && openers.every((o) => o.length === 1);
  const starts = dated.flatMap((m, i) => {
    if (!m) return [];
    const rest = lines[i].replace(RANGE, '').replace(/^[\s|,()–—-]+|[\s|,()–—-]+$/g, '');
    const note = NOTE.test(rest);
    let head = i;
    if (bulletOpens) head = openers[dates.indexOf(i)][0];
    else if (!rest || note) while (head > 0 && i - head < 2 && !dated[head - 1] && !BULLET.test(lines[head - 1]) && lines[head - 1].length < 70 && !/\.$/.test(lines[head - 1])) head--;
    return [{ head, at: i, rest: note ? '' : rest, note: note ? rest : '', from: m[1], to: m[2] }];
  });
  return starts.map((start, n) => {
    const end = starts[n + 1]?.head ?? lines.length;
    const above = lines.slice(start.head, start.at).map((l) => l.replace(BULLET, '').replace(/[\s,–—-]+$/, ''));
    const titles = (bulletOpens ? [above[0], start.rest] : [...above, start.rest]).filter(Boolean);
    let body = [[bulletOpens ? above.slice(1).join(' ') : '', start.note].filter(Boolean).join(', '), ...lines.slice(start.at + 1, end)].filter(Boolean);
    while (!bulletOpens && titles.length < 2 && body.length && !BULLET.test(body[0]) && body[0].length < 70 && !start.note && !/\.$/.test(body[0])) {
      titles.push(body[0]);
      body = body.slice(1);
    }
    const [first = '', ...others] = titles.flatMap((t) => t.split(/\s+[|@–—]\s+/));
    return {
      first, second: others.join(', '),
      from: start.from,
      to: new RegExp(`^${PRESENT}$`, 'i').test(start.to) ? '' : start.to,
      current: new RegExp(`^${PRESENT}$`, 'i').test(start.to),
      body: body.map((l) => l.replace(BULLET, '')).join('\n'),
    };
  });
}

function single(lines: string[]): Entry[] {
  const rows = lines.map((line) => ({ line: line.replace(BULLET, ''), one: ONE.exec(line.replace(BULLET, '')) }));
  if (!rows.some((r) => r.one) || rows.every((r) => r.one)) return [];
  const make = ([title = '', ...org]: string[], to: string) => emptyEntry({ title, org: org.join(', '), to });
  const closes = rows.some((r) => r.one?.[1]);
  const all: { text: string[]; to: string }[] = [];
  let open: string[] = [];
  for (const { line, one } of rows) {
    if (closes) { if (one?.[1]) { all.push({ text: open, to: one[1] }); open = []; } else open.push(line); }
    else if (one) all.push({ text: [one[3] ?? one[4]], to: one[2] ?? one[5] });
    else if (all.length) all.at(-1)!.text.push(line);
    else return [];
  }
  if (all.some((e) => !e.text.length || e.text.length > 3)) return [];
  return [...all.map((e) => make(e.text, e.to)), ...open.map((l) => make([l], ''))];
}

export function parseCvText(text: string): ParsedCv {
  const blocks: Record<Block, string[]> = { summary: [], experience: [], education: [], skills: [], languages: [], projects: [], courses: [], certificates: [], interests: [], references: [], other: [] };
  const heads: ParsedCv['heads'] = [];
  let current: Block = 'other';
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const heading = headingOf(line);
    if (heading) {
      current = heading;
      if (!heads.some((h) => h.block === heading)) heads.push({ block: heading, title: line.replace(/\s*:$/, '') });
    } else if (!CONTACT.test(line)) blocks[current].push(line);
  }
  const split = (lines: string[]) =>
    joinWrapped(lines).flatMap((l) => l.replace(BULLET, '').split(/[,;•·|]/)).map((s) => s.trim()).filter((s) => s.length > 1 && s.length <= 80);
  const jobs = entries(blocks.experience);
  const companyFirst = jobs.some((e) => COMPANY.test(e.first)) && !jobs.some((e) => COMPANY.test(e.second)) && jobs.every((e) => e.second);
  const school = blocks.education.length > 1 && BULLET.test(blocks.education[1]) && !BULLET.test(blocks.education[0]) && !RANGE.test(blocks.education[0]) ? blocks.education[0] : '';
  const extra = (lines: string[]): Entry[] => {
    const dated = entries(lines);
    const alone = dated.length ? [] : single(lines);
    return alone.length ? alone : dated.length ? dated.map((e) => emptyEntry({ title: e.first, org: e.second, from: e.from, to: e.to, current: e.current, text: e.body }))
      : joinWrapped(lines).map((l) => emptyEntry({ title: l.replace(BULLET, '').trim() })).filter((e) => e.title).slice(0, 20);
  };
  return {
    heads, companyFirst,
    extras: { projects: extra(blocks.projects), courses: extra(blocks.courses), certificates: extra(blocks.certificates), references: extra(blocks.references), interests: [...new Set(split(blocks.interests))].slice(0, 20).map((name) => emptyEntry({ title: name })) },
    summary: blocks.summary.join(' '),
    experience: jobs.map((e) => ({
      ...emptyEntry(), title: companyFirst ? e.second : e.first, org: companyFirst ? e.first : e.second, from: e.from, to: e.to, current: e.current, text: e.body,
    })),
    education: entries(blocks.education).map((e) => ({
      ...emptyEntry(), title: e.first, org: e.second || school, from: e.from, to: e.to, current: e.current, text: e.body.replace(/\n/g, ' '),
    })),
    skills: [...new Set(split(blocks.skills))].slice(0, 30).map((name) => emptyEntry({ title: name })),
    languages: blocks.languages.flatMap((l) => l.split(/[,;|·]|(?<=\b[ABC][12])\s+(?=\p{Lu})/u)).map((l) => l.trim()).filter(Boolean).slice(0, 8).map((l) => {
      const [name, ...level] = l.replace(BULLET, '').split(/\s*(?:[-–—:(])\s*|\s+(?=[ABC][12]\b)/);
      return emptyEntry({ title: name, level: languageLevel(level.join(' ')) });
    }),
  };
}
