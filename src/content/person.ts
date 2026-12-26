/* Compact notation for the made-up people in the example CVs.
   CLAUSE: Placed on new Polish CVs; English ones start without a clause, as employers there do not expect it. */
import type { Locale, Resume, TemplateId } from '@/lib/model';
import { emptyContact, emptyEntry, emptyPhoto, languageLevel, makeSection } from '@/lib/model';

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

export function toResume(p: Person, lang: Locale, photo = ''): Resume {
  const slug = p.name.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '.');
  return {
    contact: { ...emptyContact(), fullName: p.name, jobTitle: p.title, email: `${slug}@example.com`, phone: p.phone, location: p.city, website: p.web ?? '' },
    photo: { ...emptyPhoto(), src: photo, original: photo },
    clause: CLAUSE[lang],
    sections: [
      makeSection('summary', { id: 'sum', text: p.summary }),
      makeSection('experience', { id: 'exp', entries: p.jobs.map(([title, org, from, to, bullets], i) => emptyEntry({ id: `x${i}`, title, org, from, to, current: !to, text: bullets.join('\n') })) }),
      makeSection('education', { id: 'edu', entries: p.schools.map(([title, org, from, to, note], i) => emptyEntry({ id: `e${i}`, title, org, from, to, text: note ?? '' })) }),
      makeSection('skills', { id: 'ski', entries: p.skills.map((title, i) => emptyEntry({ id: `s${i}`, title })) }),
      makeSection('languages', { id: 'lan', entries: p.languages.map(([title, level], i) => emptyEntry({ id: `l${i}`, title, level: languageLevel(level) })) }),
      ...(p.extra ? [makeSection('list', { id: 'ext', title: p.extra[0], text: p.extra[1].join('\n') })] : []),
    ],
  };
}
