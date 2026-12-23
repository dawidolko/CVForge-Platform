/* Recognises experience, education, skills and languages in the text of an existing CV. Always shown for review. */
import type { EducationEntry, ExperienceEntry, LanguageEntry, SkillEntry } from './model';
import { emptyEducation, emptyExperience, emptyLanguage, emptySkill } from './model';

export type ParsedCv = {
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillEntry[];
  languages: LanguageEntry[];
};

type Block = 'summary' | 'experience' | 'education' | 'skills' | 'languages' | 'other';

const HEADINGS: [Block, RegExp][] = [
  ['summary', /^(summary|profile|about( me)?|professional summary|podsumowanie( zawodowe)?|profil( zawodowy)?|o mnie)$/],
  ['experience', /^(experience|work experience|professional experience|employment( history)?|doświadczenie( zawodowe)?|historia zatrudnienia)$/],
  ['education', /^(education|wykształcenie|edukacja)$/],
  ['skills', /^(skills|key skills|technical skills|umiejętności|kompetencje)$/],
  ['languages', /^(languages|języki( obce)?|znajomość języków)$/],
  ['other', /^(projects|projekty|courses|kursy|certificates|certyfikaty|interests|zainteresowania|hobby|references|referencje|contact|kontakt)$/],
];

const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|sty|lut|kwi|maj|cze|lip|sie|wrz|paź|lis|gru)\\p{L}*\\.?';
const DATE = `(?:(?:\\d{1,2}[./])?(?:19|20)\\d{2}|${MONTH}\\s+(?:19|20)\\d{2})`;
const PRESENT = '(?:present|now|current|obecnie|teraz|dziś|nadal)';
const RANGE = new RegExp(`(${DATE})\\s*(?:[-–—]|to|do)\\s*(${DATE}|${PRESENT})`, 'iu');

const headingOf = (line: string): Block | null => {
  const key = line.toLowerCase().replace(/[:•|]/g, '').trim();
  return HEADINGS.find(([, re]) => re.test(key))?.[0] ?? null;
};

const BULLET = /^\s*[-•*·▪◦]\s*/;

/* A dated entry is a title line or two around a date range, then its description. */
function entries(lines: string[]) {
  const dated = lines.map((line) => RANGE.exec(line));
  const starts = dated.flatMap((m, i) => {
    if (!m) return [];
    const rest = lines[i].replace(RANGE, '').replace(/^[\s|,()–—-]+|[\s|,()–—-]+$/g, '');
    let head = i;
    // Title lines usually sit just above the date.
    if (!rest) while (head > 0 && i - head < 2 && !dated[head - 1] && !BULLET.test(lines[head - 1]) && lines[head - 1].length < 70 && !/\.$/.test(lines[head - 1])) head--;
    return [{ head, at: i, rest, from: m[1], to: m[2] }];
  });
  return starts.map((start, n) => {
    const end = starts[n + 1]?.head ?? lines.length;
    const titles = [...lines.slice(start.head, start.at), start.rest].filter(Boolean);
    let body = lines.slice(start.at + 1, end);
    while (titles.length < 2 && body.length && !BULLET.test(body[0]) && body[0].length < 70 && !/\.$/.test(body[0])) {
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

export function parseCvText(text: string): ParsedCv {
  const blocks: Record<Block, string[]> = { summary: [], experience: [], education: [], skills: [], languages: [], other: [] };
  let current: Block = 'other';
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const heading = headingOf(line);
    if (heading) current = heading;
    else blocks[current].push(line);
  }
  const split = (lines: string[]) =>
    lines.flatMap((l) => l.replace(BULLET, '').split(/[,;•·|]/)).map((s) => s.trim()).filter((s) => s.length > 1 && s.length <= 50);
  return {
    summary: blocks.summary.join(' '),
    experience: entries(blocks.experience).map((e) => ({
      ...emptyExperience(), role: e.first, company: e.second, from: e.from, to: e.to, current: e.current, description: e.body,
    })),
    education: entries(blocks.education).map((e) => ({
      ...emptyEducation(), course: e.first, school: e.second, from: e.from, to: e.to || (e.current ? '…' : ''), description: e.body.replace(/\n/g, ' '),
    })),
    skills: [...new Set(split(blocks.skills))].slice(0, 30).map((name) => ({ ...emptySkill(), name })),
    languages: blocks.languages.flatMap((l) => l.split(/[,;|]/)).map((l) => l.trim()).filter(Boolean).slice(0, 8).map((l) => {
      const [name, ...level] = l.replace(BULLET, '').split(/\s*(?:[-–—:(])\s*|\s+(?=[ABC][12]\b)/);
      return { ...emptyLanguage(), name, level: level.join(' ').replace(/\)$/, '').trim() };
    }),
  };
}
