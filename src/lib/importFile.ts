/* Reads a CV from a PDF, a Word file, LinkedIn's data export, JSON Resume or a CVForge copy. Runs on this device only.
   CLAUSE: The consent to data processing is one paragraph; taken out, so it does not end up in the last job.
   row: Contact data set side by side without separators: what is left of the line is the town.
   ORDER: Sections stand in the order of the file; what the file does not name goes last.
   dress: Puts the look read from the page (lib/look.ts) and the photo cut from it on the sheet; when the page tells too
   little, the sheet keeps the plain template.
   Only the parts that are read are unpacked, so a hostile archive cannot fill the memory. */
import type { CvDoc, Entry, Kind, Resume, Section, Settings } from './model';
import { CONTACT_KEYS, emptyContact, emptyEntry, emptyPhoto, languageLevel, makeSection, normaliseResume, normaliseSettings } from './model';
import { fromJsonResume, isJsonResume } from './jsonresume';
import { headingOf, parseCvText, type Block } from './parseCv';
import { readLook } from './look';

export type Imported = { resume: Resume; settings?: Settings; docs?: CvDoc[]; text?: string; scanned?: boolean; from: 'pdf' | 'docx' | 'linkedin' | 'json' };
export class ImportError extends Error {
  reason: 'type' | 'empty' | 'broken';
  constructor(reason: 'type' | 'empty' | 'broken') { super(reason); this.reason = reason; }
}

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === ',') { rows.at(-1)!.push(cell); cell = ''; }
    else if (ch === '\n') { rows.at(-1)!.push(cell.replace(/\r$/, '')); cell = ''; rows.push([]); }
    else cell += ch;
  }
  if (cell || rows.at(-1)!.length) rows.at(-1)!.push(cell);
  const [head = [], ...body] = rows.filter((r) => r.length > 1 || r[0]);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.replace(/^﻿/, '').trim(), (r[i] ?? '').trim()])));
}

export function fromLinkedIn(files: Record<string, string>): Resume {
  const rows = (name: string) => { const key = Object.keys(files).find((f) => f.split('/').pop()!.toLowerCase() === `${name}.csv`); return key ? parseCsv(files[key]) : []; };
  const make = (kind: Kind, list: Record<string, string>[], map: (x: Record<string, string>) => Partial<Entry>) => { const entries = list.map((x) => emptyEntry(map(x))).filter((e) => e.title || e.org); return entries.length ? [makeSection(kind, { entries })] : []; };
  const p = rows('profile')[0] ?? {};
  const when = (x: Record<string, string>) => ({ from: x['Started On'] ?? x['Start Date'] ?? '', to: x['Finished On'] ?? x['End Date'] ?? '', current: !!(x['Started On'] ?? x['Start Date']) && !(x['Finished On'] ?? x['End Date']) });
  return {
    photo: emptyPhoto(), clause: '',
    contact: { ...emptyContact(), fullName: [p['First Name'], p['Last Name']].filter(Boolean).join(' '), jobTitle: p.Headline ?? '', location: p['Geo Location'] ?? '', email: rows('email addresses')[0]?.['Email Address'] ?? '', phone: rows('phonenumbers')[0]?.Number ?? '' },
    sections: [
      makeSection('summary', { text: p.Summary ?? '' }), ...make('experience', rows('positions'), (x) => ({ title: x.Title, org: x['Company Name'], city: x.Location, ...when(x), text: x.Description })),
      ...make('education', rows('education'), (x) => ({ title: x['Degree Name'], org: x['School Name'], ...when(x), text: x.Notes })), ...make('skills', rows('skills').slice(0, 20), (x) => ({ title: x.Name })),
      ...make('languages', rows('languages'), (x) => ({ title: x.Name, level: languageLevel(x.Proficiency ?? '') })), ...make('certificates', rows('certifications'), (x) => ({ title: x.Name, org: x.Authority, to: x['Started On'], link: x.Url })),
      ...make('projects', rows('projects'), (x) => ({ title: x.Title, link: x.Url, ...when(x), current: false, text: x.Description })), ...make('courses', rows('courses'), (x) => ({ title: x.Name })),
    ],
  };
}

export function docxText(xml: string): string {
  return xml.split(/<\/w:p>/).map((p) => {
    const text = (p.match(/<w:t(?: [^>]*)?>[^<]*<\/w:t>|<w:tab\/>|<w:br[^>]*\/>/g) ?? []).map((t) => (t.startsWith('<w:tab') ? ' ' : t.startsWith('<w:br') ? '\n' : t.replace(/<[^>]+>/g, ''))).join('');
    return (/<w:numPr>|ListBullet/.test(p) && text ? '- ' : '') + text;
  }).join('\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

const CLAUSE = /(?:Wyrażam zgodę|I (?:hereby )?(?:consent|agree|give (?:my )?consent))[\s\S]{20,900}?(?:\((?:RODO|GDPR)\)|2016\/679(?![\s\S]{0,700}\((?:RODO|GDPR)\))[^\n]*(?:\n(?!- )[^\n]{40,})*|RODO)\.?/i;

const ORDER: Block[] = ['summary', 'experience', 'education', 'projects', 'courses', 'certificates', 'skills', 'languages', 'interests', 'references'];

export function fromText(text: string): Resume {
  const clause = text.match(CLAUSE)?.[0] ?? '';
  const parsed = parseCvText(clause ? text.replace(clause, '') : text);
  const top = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const contact = emptyContact();
  contact.email = text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? '';
  contact.phone = text.match(/(?:\+\d{1,3}[ -]?)?(?:\(?\d{2,4}\)?[ -]?){2,4}\d{2,4}/g)?.find((p) => { const n = p.replace(/\D/g, '').length; return n >= 9 && n <= 13; })?.trim() ?? '';
  contact.linkedin = text.match(/linkedin\.com\/in\/[\w%-]+/i)?.[0] ?? '';
  contact.github = text.match(/github\.com\/[\w-]+/i)?.[0] ?? '';
  const nameAt = top.slice(0, 6).findIndex((l) => /^\p{Lu}[\p{L}'’-]+(?: \p{Lu}[\p{L}.'’-]*){1,3}$/u.test(l) && l.length < 45);
  if (nameAt >= 0) {
    contact.fullName = top[nameAt];
    const next = top[nameAt + 1] ?? '';
    if (next.length < 60 && !/[@\d|]/.test(next)) contact.jobTitle = next;
  }
  const line = top.slice(0, 8).find((l) => l.includes('|') || l.includes('•') || l.includes('·'));
  contact.location = line?.split(/[|•·]/).map((x) => x.trim()).find((x) => /^\p{Lu}[\p{L} -]+$/u.test(x) && x !== contact.fullName && x !== contact.jobTitle) ?? '';
  if (!contact.location) {
    const row = top.slice(0, 8).find((l) => contact.email && l.includes(contact.email)) ?? '';
    const rest = row.replace(contact.email, '').replace(contact.phone, '').replace(/\S+\.\S+/g, '').replace(/[|•·,]/g, ' ').trim();
    if (/^\p{Lu}[\p{L} -]{2,30}$/u.test(rest)) contact.location = rest;
  }
  if (!contact.location) {
    const near = top.findIndex((l) => Boolean(contact.email) && l === contact.email);
    contact.location = near < 0 ? '' : top.slice(Math.max(0, near - 3), near + 4).find((l) => /^\p{Lu}[\p{Ll}-]+(?:[ -]\p{Lu}[\p{Ll}-]+){0,2}$/u.test(l) && !headingOf(l) && l !== contact.fullName && l !== contact.jobTitle) ?? '';
  }
  const street = text.match(/((?:ul|al|os|pl)\. ?[^\n,]{3,60}),?\s+(\d{2}-\d{3} \p{Lu}[\p{L}-]+(?: \p{Lu}[\p{Ll}-]+)?)/u);
  if (street) contact.location = `${street[1].replace(/ (?=\d)/g, '\u00a0')}, ${street[2].replace(' ', '\u00a0')}`;
  contact.location ||= text.match(/\b\d{2}-\d{3} (\p{Lu}[\p{L}-]+(?: \p{Lu}[\p{L}-]+)?)/u)?.[1] ?? '';
  const { heads, extras } = parsed;
  const made: Partial<Record<Block, Section>> = {
    summary: makeSection('summary', { text: parsed.summary }),
    ...Object.fromEntries(Object.entries({ experience: parsed.experience, education: parsed.education, skills: parsed.skills, languages: parsed.languages, ...extras }).filter(([, entries]) => entries.length).map(([kind, entries]) => [kind, makeSection(kind as Kind, { entries })])),
  };
  const place = (b: Block) => { const i = heads.findIndex((h) => h.block === b); return i < 0 ? (b === 'summary' ? -1 : heads.length + ORDER.indexOf(b)) : i; };
  const sections = [...ORDER].sort((a, b) => place(a) - place(b)).flatMap((b) => (made[b] ? [{ ...made[b], title: heads.find((h) => h.block === b)?.title ?? '' }] : []));
  return { contact, photo: emptyPhoto(), clause: clause.replace(/\s+/g, ' '), sections };
}

type Read = Awaited<ReturnType<typeof import('@/components/importPdf')['readPdf']>>;
export function dress(resume: Resume, read: Read): Settings | undefined {
  if (!read.page) return undefined;
  const { fullName: name, jobTitle: title, email, phone } = resume.contact;
  const { settings, photo, side } = readLook(read.page.pixels, read.page.marks, read.page.measure, { name, title, contacts: [email, phone, ...CONTACT_KEYS.map((k) => resume.contact[k])].filter(Boolean), orgs: resume.sections.flatMap((s) => (s.kind === 'experience' || s.kind === 'education' ? s.entries.map((e) => e.org) : [])).filter(Boolean), skills: resume.sections.filter((s) => s.kind === 'skills').flatMap((s) => s.entries.map((e) => e.title)), companyFirst: parseCvText(read.text).companyFirst, pages: read.pages });
  if (!settings.own || resume.sections.length < 2) return undefined;
  const picture = photo && read.page.cut(photo);
  if (picture) resume.photo = { ...emptyPhoto(), src: picture, original: picture };
  for (const s of resume.sections) s.col = side.includes(s.kind) ? 'side' : 'main';
  return settings;
}

export async function importFile(file: File, onScan?: (done: number) => void): Promise<Imported> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.json')) {
    let raw: unknown;
    try { raw = JSON.parse(await file.text()); } catch { throw new ImportError('broken'); }
    if (isJsonResume(raw)) return { resume: fromJsonResume(raw), from: 'json' };
    const data = raw as { resume?: unknown; settings?: unknown; docs?: CvDoc[] };
    if (Array.isArray(data.docs)) return { resume: normaliseResume(data.docs[0]?.resume), docs: data.docs, from: 'json' };
    if (!data.resume || typeof data.resume !== 'object') throw new ImportError('type');
    return { resume: normaliseResume(data.resume, data.settings), settings: normaliseSettings(data.settings), from: 'json' };
  }
  if (name.endsWith('.zip') || name.endsWith('.docx') || name.endsWith('.csv')) {
    const { unzipSync, strFromU8 } = await import('fflate');
    if (name.endsWith('.csv')) return { resume: fromLinkedIn({ [name]: await file.text() }), from: 'linkedin' };
    let files: Record<string, Uint8Array>;
    try { files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => f.originalSize < 8e6 && (/\.csv$/i.test(f.name) || f.name === 'word/document.xml') }); } catch { throw new ImportError('broken'); }
    if (files['word/document.xml']) {
      const text = docxText(strFromU8(files['word/document.xml']));
      if (text.trim().length < 20) throw new ImportError('empty');
      return { resume: fromText(text), text, from: 'docx' };
    }
    const resume = fromLinkedIn(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strFromU8(v)])));
    if (!resume.contact.fullName && resume.sections.length < 2) throw new ImportError('type');
    return { resume, from: 'linkedin' };
  }
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    const { readPdf } = await import('@/components/importPdf');
    let read: Awaited<ReturnType<typeof readPdf>>;
    try { read = await readPdf(file, onScan); } catch { throw new ImportError('broken'); }
    if (read.text.trim().length < 20) throw new ImportError('empty');
    const resume = fromText(read.text);
    for (const k of CONTACT_KEYS) resume.contact[k] ||= read.contact[k] ?? '';
    resume.contact.fullName ||= read.contact.fullName ?? '';
    let settings: Settings | undefined;
    try { settings = dress(resume, read); } catch { /* A page that cannot be measured still gives its text. */ }
    read.page?.free();
    return { resume, settings, text: read.text, scanned: read.scanned, from: 'pdf' };
  }
  throw new ImportError('type');
}
