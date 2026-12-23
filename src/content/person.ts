/* Compact notation for the made-up people in the example CVs. */
import type { Resume, TemplateId } from '@/lib/model';
import type { Locale } from '@/lib/model';

export type Job = [role: string, company: string, from: string, to: string, bullets: string[]];
export type School = [course: string, school: string, from: string, to: string, note?: string];

export type Person = {
  name: string; title: string; city: string; phone: string; summary: string;
  jobs: Job[]; schools: School[]; skills: string[]; languages: [string, string][];
  extra?: [title: string, lines: string[]];
  web?: string;
};

export type ExampleText = { slug: string; job: string; title: string; description: string; intro: string; advice: string[]; person: Person };

export type Example = { id: string; template: TemplateId } & Record<Locale, ExampleText>;

export const CLAUSE: Record<Locale, string> = {
  pl: 'Wyrażam zgodę na przetwarzanie moich danych osobowych zawartych w CV w celu prowadzenia rekrutacji na stanowisko, na które aplikuję, zgodnie z art. 6 ust. 1 lit. a rozporządzenia (UE) 2016/679 (RODO).',
  en: '',
};

export function toResume(p: Person, lang: Locale): Resume {
  const slug = p.name.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '.');
  return {
    contact: { fullName: p.name, jobTitle: p.title, email: `${slug}@example.com`, phone: p.phone, location: p.city, website: p.web ?? '', linkedin: '', github: '' },
    summary: p.summary,
    experience: p.jobs.map(([role, company, from, to, bullets], i) => ({ id: `x${i}`, role, company, from, to, current: !to, description: bullets.join('\n') })),
    education: p.schools.map(([course, school, from, to, note], i) => ({ id: `e${i}`, course, school, from, to, description: note ?? '' })),
    projects: [],
    skills: p.skills.map((name, i) => ({ id: `s${i}`, name, level: 3 })),
    languages: p.languages.map(([name, level], i) => ({ id: `l${i}`, name, level })),
    custom: p.extra ? [{ id: 'c0', title: p.extra[0], body: p.extra[1].join('\n') }] : [],
    clause: CLAUSE[lang],
    photo: '',
  };
}
