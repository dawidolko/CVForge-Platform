/* The CV data model shared by the editor, the templates, the check, exports and the static pages.
   SIDE_KINDS: Sections that go to the narrow column of a two-column layout unless the writer moved them.
   level: Skill 1 to 5; for languages the CEFR step 1 (A1) to 6 (C2), 7 native, 0 not set.
   original: The picture before cropping, already re-encoded without metadata.
   Own: The layout read from an imported file (lib/look.ts), drawn by the template "own". Lengths in millimetres of the page,
   sizes in points, spacing in em; 0 and '' mean that the file has no such part.
   shape: Copies only the keys of `base`, keeping a value when its type matches.
   parseDate: Reads 03.2022, 2022-03, 3/2022, March 2022, marzec 2022 or 2022. Month 0 means only the year is
   known.
   plain: Text without the light markup for bold, italic and links.
   href: A working address for a contact item or a typed link; empty when there is none. */

export type Locale = 'pl' | 'en';

export const KINDS = [
  'summary', 'experience', 'education', 'skills', 'languages', 'projects', 'certificates', 'courses', 'awards', 'publications',
  'volunteering', 'references', 'interests', 'licences', 'links', 'qr', 'signature', 'list', 'timeline', 'text', 'tags',
] as const;
export type Kind = (typeof KINDS)[number];
export type Shape = 'text' | 'timeline' | 'tags' | 'levels' | 'links' | 'qr' | 'signature';

export const SHAPE: Record<Kind, Shape> = {
  summary: 'text', text: 'text', experience: 'timeline', education: 'timeline', projects: 'timeline', certificates: 'timeline',
  courses: 'timeline', awards: 'timeline', publications: 'timeline', volunteering: 'timeline', references: 'timeline', timeline: 'timeline',
  skills: 'tags', interests: 'tags', licences: 'tags', tags: 'tags', languages: 'levels', links: 'links', list: 'text', qr: 'qr', signature: 'signature',
};
export const BULLETED: Kind[] = ['experience', 'projects', 'volunteering', 'timeline', 'list'];
export const SIDE_KINDS: Kind[] = ['skills', 'languages', 'interests', 'licences', 'links', 'qr', 'tags', 'certificates'];

export type Entry = {
  id: string; title: string; org: string; city: string; link: string; from: string; to: string; current: boolean; text: string;
  level: number; hidden: boolean;
};
export type Section = {
  id: string; kind: Kind; title: string; text: string; entries: Entry[]; hidden: boolean;
  col: 'auto' | 'main' | 'side'; newPage: boolean;
};

export const CONTACT_KEYS = ['email', 'phone', 'location', 'website', 'linkedin', 'github'] as const;
export type ContactKey = (typeof CONTACT_KEYS)[number];
export type Contact = { fullName: string; jobTitle: string; order: ContactKey[] } & Record<ContactKey, string>;

export type Photo = {
  src: string;
  original: string;
  zoom: number; x: number; y: number; rotate: number; brightness: number;
  contrast: number; warmth: number; saturation: number;
  shape: 'auto' | 'circle' | 'rounded' | 'square' | 'portrait' | 'oval' | 'arch';
  size: number; border: number; place: 'auto' | 'left' | 'right' | 'side'; hidden: boolean;
};

export type Resume = { contact: Contact; photo: Photo; sections: Section[]; clause: string };

export const TEMPLATE_IDS = [
  'classic', 'minimal', 'executive', 'gazette', 'modern', 'timeline', 'ledger', 'slate', 'portrait', 'passport', 'profile', 'gallery',
  'sidebar', 'atlas', 'nordic', 'quarter', 'monogram', 'foundry', 'signal', 'frame', 'scholar', 'faculty', 'compact', 'plain', 'office',
] as const;
export type GalleryId = (typeof TEMPLATE_IDS)[number];
export type TemplateId = GalleryId | 'own';

export const FONTS = {
  instrument: ['Instrument Sans', 'sans-serif'], source: ['Source Sans 3', 'sans-serif'], inter: ['Inter', 'sans-serif'], figtree: ['Figtree', 'sans-serif'],
  manrope: ['Manrope', 'sans-serif'], public: ['Public Sans', 'sans-serif'], archivo: ['Archivo', 'sans-serif'], serif: ['Source Serif 4', 'serif'],
  garamond: ['EB Garamond', 'serif'], lora: ['Lora', 'serif'], bitter: ['Bitter', 'serif'], literata: ['Literata', 'serif'],
  poppins: ['Poppins', 'sans-serif'], montserrat: ['Montserrat', 'sans-serif'],
  opensans: ['Open Sans', 'sans-serif'], roboto: ['Roboto', 'sans-serif'], lato: ['Lato', 'sans-serif'], nunito: ['Nunito Sans', 'sans-serif'], work: ['Work Sans', 'sans-serif'],
  plex: ['IBM Plex Sans', 'sans-serif'], dm: ['DM Sans', 'sans-serif'], raleway: ['Raleway', 'sans-serif'], grotesk: ['Space Grotesk', 'sans-serif'],
  playfair: ['Playfair Display', 'serif'], merriweather: ['Merriweather', 'serif'], ptserif: ['PT Serif', 'serif'], baskerville: ['Libre Baskerville', 'serif'], crimson: ['Crimson Pro', 'serif'],
} as const;
export type FontId = keyof typeof FONTS;
export const FONT_IDS = Object.keys(FONTS) as FontId[];

export const HEADINGS = ['auto', 'rule', 'over', 'plain', 'caps', 'bar', 'block', 'lines', 'short', 'dotted', 'double', 'box'] as const;
export const BULLETS = ['dot', 'dash', 'square', 'ring', 'none', 'triangle', 'diamond', 'check'] as const;
export const DATES = ['typed', 'MM.YYYY', 'MMM YYYY', 'YYYY'] as const;
export const LEVELS = ['text', 'dots', 'bar'] as const;
export const TAG_LOOKS = ['auto', 'inline', 'chips', 'list', 'outline', 'columns'] as const;
export const PAPERS = ['#ffffff', '#fbfaf6', '#f6f7f9', '#f4f8f3', '#fbf4f3', '#f3f5fb'] as const;

export const OWN = {
  layout: 'single' as 'single' | 'left' | 'right', contacts: 'head' as 'head' | 'side', entry: 'under' as 'right' | 'under' | 'left',
  sideFill: '', sideText: '#1b1f26', sideTop: 15, sideSize: 1, sideSpacing: 0, sideLeading: 1.4, sideLeft: 10, sideRight: 8,
  mainTop: 40, mainLeft: 15, mainRight: 15, spacing: 0,
  bandX: 0, bandY: 0, bandW: 0, bandH: 0, bandFill: '',
  nameX: 15, nameY: 15, nameW: 120, nameSize: 26, nameSpacing: 0, nameWeight: 700, nameCaps: false, nameRows: 1, nameAlign: 'left' as 'left' | 'center' | 'right', nameColor: '#1b1f26',
  titleSize: 12, contactX: 15, contactY: 30, contactW: 120, contactRow: false, contactColor: '#1b1f26',
  titleColor: '#1b1f26', titleWeight: 450, titleItalic: false, titleGap: 0.5, contactSize: 1, contactGap: 0.45, contactHead: '', iconColor: '#1b1f26', chipFill: '', clauseColor: '#1b1f26', clauseSize: 0.82, clauseItalic: false, nameFont: 'source' as FontId,
  photoX: 0, photoY: 0, photoW: 0, photoH: 0, photoRound: false, photoRadius: 0, boxX: 0, boxY: 0, boxW: 0, boxH: 0, boxFill: '',
  dateColor: '#1b1f26', dateItalic: false, orgColor: '#1b1f26', sideHeadColor: '#1b1f26', headAlign: 'left' as 'left' | 'center',
  headSize: 12, headWeight: 600, headGap: 2, orgFirst: false, points: false, fit: false,
};
export type Own = typeof OWN & { base: Partial<Settings> };

export type Settings = {
  template: TemplateId; accent: string;
  mark: string; text: string; font: FontId; headFont: FontId; size: number; leading: number; margin: number; gap: number; side: number;
  heading: (typeof HEADINGS)[number]; bullets: (typeof BULLETS)[number]; dates: (typeof DATES)[number]; levels: (typeof LEVELS)[number]; tags: (typeof TAG_LOOKS)[number];
  icons: boolean; logos: boolean; paper: string; format: 'a4' | 'letter'; numbers: boolean; own: Own | null;
  nameScale: number; headScale: number; track: number; nameCaps: boolean; headCaps: boolean; justify: boolean;
};

export type Letter = { city: string; date: string; recipient: string; company: string; subject: string; greeting: string; body: string; closing: string };
export type Version = { id: string; name: string; at: number; resume: Resume; settings: Settings };
export type CvDoc = {
  id: string; name: string; lang: Locale; resume: Resume; settings: Settings; letter: Letter;
  advert: string;
  ignored: string[]; versions: Version[]; updatedAt: number;
};

export const DEFAULT_SETTINGS: Settings = {
  template: 'classic', accent: '#0e6b54', mark: '', text: '#1b1f26', font: 'source', headFont: 'source', size: 10, leading: 1.42, margin: 15, gap: 1, side: 32,
  heading: 'auto', bullets: 'dot', dates: 'typed', levels: 'text', tags: 'auto', icons: false, logos: false, paper: '#ffffff', format: 'a4', numbers: false, own: null,
  nameScale: 1, headScale: 1, track: 0, nameCaps: false, headCaps: false, justify: false,
};

export const newId = () => Math.random().toString(36).slice(2, 10);

export const emptyEntry = (over: Partial<Entry> = {}): Entry => ({
  id: newId(), title: '', org: '', city: '', link: '', from: '', to: '', current: false, text: '', level: 0, hidden: false, ...over,
});
export const makeSection = (kind: Kind, over: Partial<Section> = {}): Section => ({
  id: newId(), kind, title: '', text: '', entries: [], hidden: false, col: 'auto', newPage: false, ...over,
});
export const emptyContact = (): Contact => ({
  fullName: '', jobTitle: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', order: [...CONTACT_KEYS],
});
export const emptyPhoto = (): Photo => ({
  src: '', original: '', zoom: 1, x: 0, y: 0, rotate: 0, brightness: 1, contrast: 1, warmth: 0, saturation: 1, shape: 'auto', size: 100, border: 0, place: 'auto', hidden: false,
});
export const emptyLetter = (): Letter => ({ city: '', date: '', recipient: '', company: '', subject: '', greeting: '', body: '', closing: '' });

export function emptyResume(): Resume {
  return {
    contact: emptyContact(), photo: emptyPhoto(), clause: '',
    sections: [
      makeSection('summary'), makeSection('experience', { entries: [emptyEntry()] }), makeSection('education', { entries: [emptyEntry()] }),
      makeSection('skills'), makeSection('languages'),
    ],
  };
}

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

function shape<T extends object>(base: T, value: unknown): T {
  const out = { ...base } as Raw;
  if (isObject(value)) for (const key of Object.keys(out)) if (typeof value[key] === typeof out[key] && Array.isArray(value[key]) === Array.isArray(out[key])) out[key] = value[key];
  return out as T;
}
const objects = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter(isObject) : []);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const image = (v: unknown) => (/^\/portraits\/\w+\.jpg$|^data:image\/(jpeg|png|webp);base64,/.test(str(v)) ? str(v) : '');
const pick = <T,>(options: readonly T[], value: unknown, fallback: T): T => (options.includes(value as T) ? (value as T) : fallback);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function languageLevel(text: string): number {
  const step = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].findIndex((l) => text.toUpperCase().includes(l));
  if (step >= 0) return step + 1;
  return /native|mother|ojczyst|rodzim/i.test(text) ? 7 : /biegł|fluent|full prof/i.test(text) ? 6 : /komunik|professional working/i.test(text) ? 4 : /podstaw|elementary|basic/i.test(text) ? 2 : 0;
}

function migrate(raw: Raw, order: string[], hidden: string[]): Section[] {
  const entries = (list: unknown, map: (e: Raw) => Partial<Entry>) => objects(list).map((e) => emptyEntry({ id: str(e.id) || newId(), ...map(e) }));
  const made: Record<string, Section> = {
    summary: makeSection('summary', { text: str(raw.summary) }),
    experience: makeSection('experience', { entries: entries(raw.experience, (e) => ({ title: str(e.role), org: str(e.company), from: str(e.from), to: str(e.to), current: e.current === true, text: str(e.description) })) }),
    education: makeSection('education', { entries: entries(raw.education, (e) => ({ title: str(e.course), org: str(e.school), from: str(e.from), to: str(e.to), text: str(e.description) })) }),
    projects: makeSection('projects', { entries: entries(raw.projects, (e) => ({ title: str(e.name), link: str(e.link), text: str(e.description) })) }),
    skills: makeSection('skills', { entries: entries(raw.skills, (e) => ({ title: str(e.name), level: Number(e.level) || 0 })) }),
    languages: makeSection('languages', { entries: entries(raw.languages, (e) => ({ title: str(e.name), level: languageLevel(str(e.level)) })) }),
  };
  for (const c of objects(raw.custom)) made[`custom:${str(c.id)}`] = makeSection('list', { title: str(c.title), text: str(c.body) });
  const keys = [...order.filter((k) => made[k]), ...Object.keys(made).filter((k) => !order.includes(k))];
  return keys.map((k) => ({ ...made[k], hidden: hidden.includes(k) })).filter((s) => s.kind !== 'projects' || s.entries.length);
}

export function normaliseResume(value: unknown, oldSettings?: unknown): Resume {
  const raw = isObject(value) ? value : {};
  const old = isObject(oldSettings) ? oldSettings : {};
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  const contact = shape(emptyContact(), raw.contact);
  contact.order = [...new Set([...contact.order.filter((k) => CONTACT_KEYS.includes(k)), ...CONTACT_KEYS])];
  const photo = isObject(raw.photo) ? shape(emptyPhoto(), raw.photo) : { ...emptyPhoto(), src: image(raw.photo), original: image(raw.photo) };
  photo.src = image(photo.src);
  photo.original = image(photo.original);
  const sections = Array.isArray(raw.sections)
    ? objects(raw.sections).filter((s) => KINDS.includes(s.kind as Kind)).map((s) => {
        const section = shape(makeSection(s.kind as Kind), s);
        section.entries = objects(s.entries).map((e) => shape(emptyEntry(), e));
        section.col = pick(['auto', 'main', 'side'] as const, s.col, 'auto');
        return section;
      })
    : migrate(raw, strings(old.order), strings(old.hidden));
  return { contact, photo, sections, clause: str(raw.clause) };
}

function normaliseOwn(value: unknown): Own | null {
  if (!isObject(value)) return null;
  const o = shape(OWN, value) as Raw;
  for (const [key, v] of Object.entries(o)) {
    if (typeof v === 'number') o[key] = Number.isFinite(v) ? clamp(v, 0, key.endsWith('Weight') ? 900 : 300) : OWN[key as keyof typeof OWN];
    if (/(Fill|Text|Color)$/.test(key) && !/^#[0-9a-f]{6}$/i.test(v as string)) o[key] = key.endsWith('Fill') ? '' : '#1b1f26';
  }
  const own = o as Own;
  const base = Object.fromEntries(Object.entries(normaliseSettings({ ...(isObject(value.base) ? value.base : {}), own: null })).filter(([key]) => key !== 'own' && key !== 'template'));
  return { ...own, base, layout: pick(['single', 'left', 'right'] as const, own.layout, 'single'), contacts: pick(['head', 'side'] as const, own.contacts, 'head'), entry: pick(['right', 'under', 'left'] as const, own.entry, 'under'), nameAlign: pick(['left', 'center', 'right'] as const, own.nameAlign, 'left'), nameFont: pick(FONT_IDS, own.nameFont, 'source'), headAlign: pick(['left', 'center'] as const, own.headAlign, 'left'), contactHead: own.contactHead.slice(0, 60) };
}

export function normaliseSettings(value: unknown): Settings {
  const s = shape(DEFAULT_SETTINGS, value);
  const d = DEFAULT_SETTINGS;
  const hex = (v: string, f: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : f);
  const own = normaliseOwn(isObject(value) ? value.own : null);
  return {
    ...s, own,
    template: own && s.template === 'own' ? 'own' : pick(TEMPLATE_IDS as readonly TemplateId[], s.template, d.template), font: pick(FONT_IDS, s.font, d.font), headFont: pick(FONT_IDS, s.headFont, d.headFont),
    accent: hex(s.accent, d.accent), mark: hex(s.mark, ''), text: hex(s.text, d.text), paper: hex(s.paper, d.paper),
    size: clamp(s.size, 7.5, 13), leading: clamp(s.leading, 1.15, 1.8), margin: clamp(s.margin, 8, 28), gap: clamp(s.gap, 0.4, 2), side: clamp(s.side, 22, 45),
    nameScale: clamp(s.nameScale, 0.6, 1.6), headScale: clamp(s.headScale, 0.7, 1.5), track: clamp(s.track, 0, 0.2),
    heading: pick(HEADINGS, s.heading, 'auto'), bullets: pick(BULLETS, s.bullets, 'dot'), dates: pick(DATES, s.dates, 'typed'),
    levels: pick(LEVELS, s.levels, 'text'), tags: pick(TAG_LOOKS, s.tags, 'auto'), format: pick(['a4', 'letter'] as const, s.format, 'a4'),
  };
}

const filled = (...values: string[]) => values.some((v) => v.trim() !== '');
export const entryHasContent = (e: Entry) => filled(e.title, e.org, e.text, e.link);

export function sectionHasContent(s: Section): boolean {
  if (SHAPE[s.kind] === 'signature') return true;
  return filled(s.text) || s.entries.some((e) => !e.hidden && entryHasContent(e));
}
export const visibleSections = (resume: Resume) => resume.sections.filter((s) => !s.hidden && sectionHasContent(s));
export const inSide = (s: Section) => s.col === 'side' || (s.col === 'auto' && SIDE_KINDS.includes(s.kind));

const MONTHS: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  pl: ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'],
};
export function parseDate(text: string): { year: number; month: number } | null {
  const t = text.trim().toLowerCase();
  const year = t.match(/\b(19|20)\d{2}\b/);
  if (!year) return null;
  const rest = t.replace(year[0], ' ');
  const number = rest.match(/\b(0?[1-9]|1[0-2])\b/);
  let month = number ? Number(number[1]) : 0;
  if (!month) for (const names of Object.values(MONTHS)) names.forEach((n, i) => { if (rest.includes(n.toLowerCase()) || (n === 'maj' && rest.includes('maja'))) month = i + 1; });
  return { year: Number(year[0]), month };
}
export function formatDate(text: string, format: Settings['dates'], lang: Locale): string {
  const d = format === 'typed' ? null : parseDate(text);
  if (!d) return text.trim();
  if (format === 'YYYY' || !d.month) return String(d.year);
  return format === 'MM.YYYY' ? `${String(d.month).padStart(2, '0')}.${d.year}` : `${MONTHS[lang][d.month - 1]} ${d.year}`;
}
export function dateRange(e: Pick<Entry, 'from' | 'to' | 'current'>, present: string, format: Settings['dates'] = 'typed', lang: Locale = 'en'): string {
  const start = formatDate(e.from, format, lang);
  const end = e.current ? present : formatDate(e.to, format, lang);
  return start && end ? `${start} – ${end}` : start || end;
}

export const lines = (text: string) => text.split('\n').map((l) => l.replace(/^\s*[-•·▪]\s+/, '').trim()).filter(Boolean);
export const plain = (text: string) => text.replace(/\[([^\]\n]+)\]\((?:https?:|mailto:|tel:)[^)\s]+\)/g, '$1').replace(/\*\*([^*\n]+)\*\*/g, '$1').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2');

export function contactRows(contact: Contact): { key: ContactKey; value: string }[] {
  return contact.order.map((key) => ({ key, value: contact[key].trim() })).filter((r) => r.value);
}
export function href(value: string, key?: ContactKey): string {
  const v = value.trim();
  if (key === 'email' || /^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return `mailto:${v}`;
  if (key === 'phone') return `tel:${v.replace(/[^\d+]/g, '')}`;
  if (key === 'location') return '';
  if (/^https?:\/\//i.test(v)) return v;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v) ? `https://${v}` : '';
}
