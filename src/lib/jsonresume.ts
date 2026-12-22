/* JSON Resume (jsonresume.org schema) import and export. */
import type { Resume } from './model';
import { descriptionLines, newId, normaliseResume } from './model';

type Json = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v.filter((x) => x && typeof x === 'object') as Json[]) : []);
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);

export function toJsonResume(resume: Resume): Json {
  const c = resume.contact;
  const profiles = [
    c.linkedin && { network: 'LinkedIn', url: withScheme(c.linkedin) },
    c.github && { network: 'GitHub', url: withScheme(c.github) },
  ].filter(Boolean);
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: c.fullName, label: c.jobTitle, email: c.email, phone: c.phone,
      url: c.website ? withScheme(c.website) : '', summary: resume.summary,
      location: { address: c.location }, profiles,
    },
    work: resume.experience.filter((e) => e.role || e.company).map((e) => ({
      name: e.company, position: e.role, startDate: e.from, endDate: e.current ? '' : e.to,
      highlights: descriptionLines(e.description),
    })),
    education: resume.education.filter((e) => e.course || e.school).map((e) => ({
      institution: e.school, area: e.course, startDate: e.from, endDate: e.to,
      courses: descriptionLines(e.description),
    })),
    projects: resume.projects.filter((e) => e.name).map((e) => ({ name: e.name, url: e.link, description: e.description })),
    skills: resume.skills.filter((e) => e.name).map((e) => ({ name: e.name })),
    languages: resume.languages.filter((e) => e.name).map((e) => ({ language: e.name, fluency: e.level })),
  };
}

function withScheme(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

export function isJsonResume(value: unknown): boolean {
  return !!value && typeof value === 'object' && ('basics' in value || 'work' in value);
}

export function fromJsonResume(value: Json): Resume {
  const basics = (value.basics ?? {}) as Json;
  const location = (basics.location ?? {}) as Json;
  const profile = (name: string) => bare(str(arr(basics.profiles).find((p) => str(p.network).toLowerCase() === name)?.url));
  const custom = [
    { title: 'Certificates', lines: arr(value.certificates).map((x) => [str(x.name), str(x.issuer), str(x.date)].filter(Boolean).join(', ')) },
    { title: 'Awards', lines: arr(value.awards).map((x) => [str(x.title), str(x.awarder)].filter(Boolean).join(', ')) },
    { title: 'Volunteering', lines: arr(value.volunteer).map((x) => [str(x.position), str(x.organization)].filter(Boolean).join(', ')) },
    { title: 'Interests', lines: arr(value.interests).map((x) => str(x.name)) },
  ].filter((s) => s.lines.some(Boolean));
  return normaliseResume({
    contact: {
      fullName: str(basics.name), jobTitle: str(basics.label), email: str(basics.email), phone: str(basics.phone),
      website: bare(str(basics.url)), linkedin: profile('linkedin'), github: profile('github'),
      location: [str(location.address), str(location.city), str(location.countryCode)].filter(Boolean).join(', '),
    },
    summary: str(basics.summary),
    experience: arr(value.work).map((w) => ({
      id: newId(), role: str(w.position), company: str(w.name) || str(w.company), from: str(w.startDate), to: str(w.endDate),
      current: !!str(w.startDate) && !str(w.endDate),
      description: [...(texts(w.highlights).length ? texts(w.highlights) : [str(w.summary)])].join('\n'),
    })),
    education: arr(value.education).map((e) => ({
      id: newId(), course: [str(e.studyType), str(e.area)].filter(Boolean).join(', '), school: str(e.institution),
      from: str(e.startDate), to: str(e.endDate), description: texts(e.courses).join(', '),
    })),
    projects: arr(value.projects).map((p) => ({ id: newId(), name: str(p.name), link: str(p.url), description: str(p.description) })),
    skills: arr(value.skills).map((s) => ({ id: newId(), name: str(s.name), level: 3 })),
    languages: arr(value.languages).map((l) => ({ id: newId(), name: str(l.language), level: str(l.fluency) })),
    custom: custom.map((s) => ({ id: newId(), title: s.title, body: s.lines.filter(Boolean).join('\n') })),
  });
}
