/* The CV data model shared by the builder, the templates, exports and the static pages. */

export type Locale = 'pl' | 'en';

export type Contact = {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
};

export type ExperienceEntry = {
  id: string;
  role: string;
  company: string;
  from: string;
  to: string;
  current: boolean;
  description: string;
};
export type EducationEntry = { id: string; course: string; school: string; from: string; to: string; description: string };
export type ProjectEntry = { id: string; name: string; link: string; description: string };
export type SkillEntry = { id: string; name: string; level: number };
export type LanguageEntry = { id: string; name: string; level: string };
export type CustomSection = { id: string; title: string; body: string };

export type Resume = {
  contact: Contact;
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
  skills: SkillEntry[];
  languages: LanguageEntry[];
  custom: CustomSection[];
  clause: string;
  /** A small JPEG data URL; empty means no photo. */
  photo: string;
};

export type BuiltInSection = 'summary' | 'experience' | 'education' | 'projects' | 'skills' | 'languages';
export type SectionKey = BuiltInSection | `custom:${string}`;
export const BUILT_IN_SECTIONS: BuiltInSection[] = ['summary', 'experience', 'education', 'projects', 'skills', 'languages'];

export const TEMPLATE_IDS = [
  'classic', 'sidebar', 'minimal', 'timeline', 'compact', 'modern', 'gazette', 'ledger', 'monogram', 'foundry',
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const FONT_PAIRS = ['grotesk', 'book', 'editorial', 'press'] as const;
export type FontPair = (typeof FONT_PAIRS)[number];
export const DENSITIES = ['compact', 'normal', 'airy'] as const;
export type Density = (typeof DENSITIES)[number];

export type Settings = {
  template: TemplateId;
  accent: string;
  fontScale: number;
  showSkillLevels: boolean;
  fontPair: FontPair;
  density: Density;
  /** How many pages the writer is aiming for. */
  pages: 1 | 2;
  order: SectionKey[];
  hidden: SectionKey[];
};

export type Letter = {
  city: string;
  date: string;
  recipient: string;
  company: string;
  subject: string;
  greeting: string;
  body: string;
  closing: string;
};

export type CvDoc = {
  id: string;
  name: string;
  resume: Resume;
  settings: Settings;
  letter: Letter;
  /** The job advert this version is written for. */
  advert: string;
  updatedAt: number;
};

export const ACCENTS = [
  { id: 'ink', value: '#171411' },
  { id: 'ember', value: '#a93c07' },
  { id: 'verdigris', value: '#1d6b5c' },
  { id: 'ocean', value: '#155e75' },
  { id: 'navy', value: '#1e3a5f' },
  { id: 'berry', value: '#9f1239' },
  { id: 'moss', value: '#3f6212' },
  { id: 'brass', value: '#7c5a10' },
] as const;

export const DEFAULT_SETTINGS: Settings = {
  template: 'classic',
  accent: '#171411',
  fontScale: 1,
  showSkillLevels: false,
  fontPair: 'grotesk',
  density: 'normal',
  pages: 1,
  order: [...BUILT_IN_SECTIONS],
  hidden: [],
};

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const emptyExperience = (): ExperienceEntry => ({ id: newId(), role: '', company: '', from: '', to: '', current: false, description: '' });
export const emptyEducation = (): EducationEntry => ({ id: newId(), course: '', school: '', from: '', to: '', description: '' });
export const emptyProject = (): ProjectEntry => ({ id: newId(), name: '', link: '', description: '' });
export const emptySkill = (): SkillEntry => ({ id: newId(), name: '', level: 3 });
export const emptyLanguage = (): LanguageEntry => ({ id: newId(), name: '', level: '' });

export function emptyContact(): Contact {
  return { fullName: '', jobTitle: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '' };
}

export function emptyResume(): Resume {
  return {
    contact: emptyContact(),
    summary: '',
    experience: [emptyExperience()],
    education: [emptyEducation()],
    projects: [],
    skills: [emptySkill()],
    languages: [emptyLanguage()],
    custom: [],
    clause: '',
    photo: '',
  };
}

export function emptyLetter(): Letter {
  return { city: '', date: '', recipient: '', company: '', subject: '', greeting: '', body: '', closing: '' };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Copies only the keys of `base`, keeping a value when its type matches. */
function shape<T extends object>(base: T, value: unknown): T {
  const out = { ...base } as Record<string, unknown>;
  if (isObject(value)) {
    for (const key of Object.keys(out)) {
      if (typeof value[key] === typeof out[key]) out[key] = value[key];
    }
  }
  return out as T;
}

function list<T extends { id: string }>(value: unknown, make: () => T): T[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isObject).map((item) => {
    const entry = shape(make(), item);
    if (typeof item.id === 'string' && item.id) entry.id = item.id;
    return entry;
  });
}

/** Turns anything read from storage or a file into a complete resume. */
export function normaliseResume(value: unknown): Resume {
  const raw = isObject(value) ? value : {};
  const photo = typeof raw.photo === 'string' && raw.photo.startsWith('data:image/') ? raw.photo : '';
  return {
    contact: shape(emptyContact(), raw.contact),
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    experience: list(raw.experience, emptyExperience),
    education: list(raw.education, emptyEducation),
    projects: list(raw.projects, emptyProject),
    skills: list(raw.skills, emptySkill),
    languages: list(raw.languages, emptyLanguage),
    custom: list(raw.custom, () => ({ id: newId(), title: '', body: '' })),
    clause: typeof raw.clause === 'string' ? raw.clause : '',
    photo,
  };
}

export function normaliseSettings(value: unknown): Settings {
  const raw = isObject(value) ? value : {};
  const settings = shape(DEFAULT_SETTINGS, raw);
  if (!TEMPLATE_IDS.includes(settings.template)) settings.template = 'classic';
  if (!FONT_PAIRS.includes(settings.fontPair)) settings.fontPair = 'grotesk';
  if (!DENSITIES.includes(settings.density)) settings.density = 'normal';
  if (!/^#[0-9a-f]{6}$/i.test(settings.accent)) settings.accent = DEFAULT_SETTINGS.accent;
  settings.fontScale = Math.min(1.1, Math.max(0.85, settings.fontScale));
  settings.pages = settings.pages === 2 ? 2 : 1;
  const keys = (input: unknown) => (Array.isArray(input) ? input.filter((k): k is SectionKey => typeof k === 'string') : []);
  settings.order = Array.isArray(raw.order) ? keys(raw.order) : [...BUILT_IN_SECTIONS];
  settings.hidden = keys(raw.hidden);
  return settings;
}

/** Every section of this CV in the chosen order; new ones are appended. */
export function sectionOrder(resume: Resume, settings: Settings): SectionKey[] {
  const known: SectionKey[] = [...BUILT_IN_SECTIONS, ...resume.custom.map((c): SectionKey => `custom:${c.id}`)];
  const ordered = settings.order.filter((key, i) => known.includes(key) && settings.order.indexOf(key) === i);
  return [...ordered, ...known.filter((key) => !ordered.includes(key))];
}

export function sectionHasContent(resume: Resume, key: SectionKey): boolean {
  const filled = (...values: string[]) => values.some((v) => v.trim() !== '');
  switch (key) {
    case 'summary': return filled(resume.summary);
    case 'experience': return resume.experience.some((e) => filled(e.role, e.company, e.description));
    case 'education': return resume.education.some((e) => filled(e.course, e.school));
    case 'projects': return resume.projects.some((e) => filled(e.name, e.description));
    case 'skills': return resume.skills.some((e) => filled(e.name));
    case 'languages': return resume.languages.some((e) => filled(e.name));
    default: {
      const section = resume.custom.find((c) => `custom:${c.id}` === key);
      return !!section && filled(section.body);
    }
  }
}

export function dateRange(from: string, to: string, current: boolean, presentLabel: string): string {
  const start = from.trim();
  const end = current ? presentLabel : to.trim();
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

/** One bullet per non-empty line, with any typed bullet characters removed. */
export function descriptionLines(description: string): string[] {
  return description
    .split('\n')
    .map((line) => line.replace(/^\s*[-•*·]\s*/, '').trim())
    .filter(Boolean);
}

export function contactRows(resume: Resume): { key: keyof Contact; value: string }[] {
  const keys: (keyof Contact)[] = ['email', 'phone', 'location', 'website', 'linkedin', 'github'];
  return keys.map((key) => ({ key, value: resume.contact[key].trim() })).filter((row) => row.value);
}
