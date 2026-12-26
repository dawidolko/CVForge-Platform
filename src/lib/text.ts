/* The CV and the letter as plain lines in the order a parser reads them; the source of the TXT and DOCX exports.
   rich: For Word: the text with its bold, italic and links, and the dates that stand on the right. */
import type { Letter, Locale, Resume, Settings } from './model';
import { BULLETED, contactRows, dateRange, href, lines, plain, SHAPE, visibleSections } from './model';
import { LABELS, levelText, sectionTitle } from './labels';

export type Line = {
  kind: 'name' | 'title' | 'contact' | 'line' | 'heading' | 'bullet' | 'role' | 'small' | 'para'; text: string;
  rich?: string; date?: string;
};

const linked = (text: string, url: string) => (url && !/[[\]()]/.test(text + url) ? `[${text}](${url})` : text);

export function headLines(resume: Resume): Line[] {
  const rows = contactRows(resume.contact);
  return [{ kind: 'name', text: resume.contact.fullName }, { kind: 'title', text: resume.contact.jobTitle },
    { kind: 'contact', text: rows.map((r) => r.value).join(' | '), rich: rows.map((r) => linked(r.value, href(r.value, r.key).replace(/\s/g, ''))).join('  |  ') }];
}
export function textLines(resume: Resume, settings: Settings, lang: Locale): Line[] {
  const L = LABELS[lang];
  const out = headLines(resume);
  for (const s of visibleSections(resume)) {
    if (SHAPE[s.kind] === 'signature') continue;
    const body: Line['kind'] = BULLETED.includes(s.kind) ? 'bullet' : 'line';
    out.push({ kind: 'heading', text: sectionTitle(s, lang) });
    const points = s.text.split('\n').some((l) => /^\s*•/.test(l));
    lines(s.text).forEach((rich) => out.push({ kind: points ? 'bullet' : body, text: plain(rich), rich }));
    const entries = s.entries.filter((e) => !e.hidden && (e.title || e.org || e.link));
    if (SHAPE[s.kind] === 'tags') out.push({ kind: 'line', text: entries.map((e) => plain(e.title)).join(', ') });
    else if (SHAPE[s.kind] === 'levels') entries.forEach((e) => out.push({ kind: 'line', text: [e.title, levelText(e.level, lang)].filter(Boolean).join(': ') }));
    else if (SHAPE[s.kind] === 'links') entries.forEach((e) => out.push({ kind: 'line', text: [e.title, e.link].filter(Boolean).join(': '), rich: [e.title, linked(e.link, href(e.link))].filter(Boolean).join(': ') }));
    else entries.forEach((e) => {
      const date = dateRange(e, L.present, settings.dates, lang);
      out.push({ kind: 'role', text: [plain(e.title), date].filter(Boolean).join(' | '), rich: e.title, date });
      if (e.org || e.city || e.link) out.push({ kind: 'line', text: [e.org, e.city, e.link].filter(Boolean).join(', '), rich: [e.org, e.city, linked(e.link, href(e.link))].filter(Boolean).join(', ') });
      lines(e.text).forEach((rich) => out.push({ kind: body, text: plain(rich), rich }));
    });
  }
  if (resume.clause.trim()) out.push({ kind: 'small', text: resume.clause.trim() });
  return out.filter((l) => l.text.trim());
}
export function letterLines(letter: Letter, resume: Resume): Line[] {
  const line = (text: string): Line => ({ kind: 'line', text });
  const para = (text: string): Line => ({ kind: 'para', text });
  return [...headLines(resume), para([letter.city, letter.date].filter(Boolean).join(', ')), line(letter.recipient), line(letter.company), { kind: 'role' as const, text: letter.subject }, para(letter.greeting),
    ...letter.body.split(/\n+/).map(para), line(letter.closing), line(resume.contact.fullName), { kind: 'small' as const, text: resume.clause }].filter((l) => l.text.trim());
}
const asText = (list: Line[]) => list.map((l) => (l.kind === 'heading' ? `\n${l.text.toUpperCase()}` : l.kind === 'bullet' ? `- ${l.text}` : l.text)).join('\n').trim() + '\n';
export const plainText = (resume: Resume, settings: Settings, lang: Locale) => asText(textLines(resume, settings, lang));
export const letterText = (letter: Letter, resume: Resume) => asText(letterLines(letter, resume)).replace(/\n/g, '\n\n').trim() + '\n';
