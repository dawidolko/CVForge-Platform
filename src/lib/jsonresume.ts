/* JSON Resume (jsonresume.org schema) import and export. */
import type { Entry, Kind, Resume, Section } from './model';
import { emptyContact, emptyEntry, emptyPhoto, href, languageLevel, lines, makeSection, plain } from './model';
import { levelText } from './labels';

type Json = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v.filter((x) => x && typeof x === 'object') as Json[]) : []);
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

export function toJsonResume(r: Resume): Json {
  const c = r.contact;
  const of = (...kinds: Kind[]) => r.sections.filter((s) => kinds.includes(s.kind) && !s.hidden).flatMap((s) => s.entries.filter((e) => !e.hidden && (e.title || e.org)));
  const dates = (e: Entry) => ({ startDate: e.from, endDate: e.current ? '' : e.to });
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: c.fullName, label: c.jobTitle, email: c.email, phone: c.phone, url: href(c.website), summary: plain(r.sections.find((s) => s.kind === 'summary')?.text ?? ''), location: { address: c.location },
      profiles: [c.linkedin && { network: 'LinkedIn', url: href(c.linkedin) }, c.github && { network: 'GitHub', url: href(c.github) }].filter(Boolean),
    },
    work: of('experience').map((e) => ({ name: e.org, position: e.title, location: e.city, url: href(e.link), ...dates(e), highlights: lines(plain(e.text)) })),
    volunteer: of('volunteering').map((e) => ({ organization: e.org, position: e.title, ...dates(e), highlights: lines(plain(e.text)) })),
    education: of('education').map((e) => ({ institution: e.org, area: e.title, ...dates(e), courses: lines(plain(e.text)) })),
    projects: of('projects').map((e) => ({ name: e.title, url: href(e.link), ...dates(e), highlights: lines(plain(e.text)) })),
    certificates: of('certificates', 'courses').map((e) => ({ name: e.title, issuer: e.org, date: e.to || e.from, url: href(e.link) })),
    awards: of('awards').map((e) => ({ title: e.title, awarder: e.org, date: e.to || e.from, summary: plain(e.text) })),
    publications: of('publications').map((e) => ({ name: e.title, publisher: e.org, releaseDate: e.to || e.from, url: href(e.link) })),
    skills: of('skills').map((e) => ({ name: e.title })), languages: of('languages').map((e) => ({ language: e.title, fluency: levelText(e.level, 'en') })), interests: of('interests').map((e) => ({ name: e.title })),
    references: of('references').map((e) => ({ name: e.title, reference: plain(e.text) })),
  };
}
export const isJsonResume = (value: unknown): value is Json => !!value && typeof value === 'object' && ('basics' in value || 'work' in value);

export function fromJsonResume(value: Json): Resume {
  const basics = (value.basics ?? {}) as Json;
  const place = (basics.location ?? {}) as Json;
  const profile = (name: string) => bare(str(arr(basics.profiles).find((p) => str(p.network).toLowerCase() === name)?.url));
  const make = (kind: Kind, list: unknown, map: (x: Json) => Partial<Entry>): Section[] => {
    const entries = arr(list).map((x) => emptyEntry(map(x))).filter((e) => e.title || e.org);
    return entries.length ? [makeSection(kind, { entries })] : [];
  };
  const dates = (x: Json) => ({ from: str(x.startDate), to: str(x.endDate), current: !!str(x.startDate) && !str(x.endDate) });
  const points = (x: Json) => (texts(x.highlights).length ? texts(x.highlights) : [str(x.summary) || str(x.description)]).filter(Boolean).join('\n');
  return {
    photo: emptyPhoto(), clause: '',
    contact: { ...emptyContact(), fullName: str(basics.name), jobTitle: str(basics.label), email: str(basics.email), phone: str(basics.phone), website: bare(str(basics.url)), linkedin: profile('linkedin'), github: profile('github'), location: [str(place.address), str(place.city), str(place.countryCode)].filter(Boolean).join(', ') },
    sections: [
      makeSection('summary', { text: str(basics.summary) }),
      ...make('experience', value.work, (x) => ({ title: str(x.position), org: str(x.name) || str(x.company), city: str(x.location), link: bare(str(x.url)), ...dates(x), text: points(x) })),
      ...make('education', value.education, (x) => ({ title: [str(x.studyType), str(x.area)].filter(Boolean).join(', '), org: str(x.institution), ...dates(x), text: texts(x.courses).join('\n') })),
      ...make('projects', value.projects, (x) => ({ title: str(x.name), link: bare(str(x.url)), from: str(x.startDate), to: str(x.endDate), text: points(x) })),
      ...make('skills', value.skills, (x) => ({ title: str(x.name) })), ...make('languages', value.languages, (x) => ({ title: str(x.language), level: languageLevel(str(x.fluency)) })),
      ...make('certificates', value.certificates, (x) => ({ title: str(x.name), org: str(x.issuer), to: str(x.date), link: bare(str(x.url)) })), ...make('awards', value.awards, (x) => ({ title: str(x.title), org: str(x.awarder), to: str(x.date), text: str(x.summary) })),
      ...make('publications', value.publications, (x) => ({ title: str(x.name), org: str(x.publisher), to: str(x.releaseDate), link: bare(str(x.url)) })), ...make('volunteering', value.volunteer, (x) => ({ title: str(x.position), org: str(x.organization), ...dates(x), text: points(x) })),
      ...make('interests', value.interests, (x) => ({ title: str(x.name) })), ...make('references', value.references, (x) => ({ title: str(x.name), text: str(x.reference) })),
    ],
  };
}
