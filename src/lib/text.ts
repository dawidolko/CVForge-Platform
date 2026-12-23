/* The CV as plain lines in the order a parser reads them; the source of the TXT and DOCX exports. */
import type { Locale, Resume, Settings } from './model';
import { BULLETED, contactRows, dateRange, lines, plain, SHAPE, visibleSections } from './model';
import { LABELS, levelText, sectionTitle } from './labels';

export type Line = { kind: 'name' | 'line' | 'heading' | 'bullet' | 'role'; text: string };

export function textLines(resume: Resume, settings: Settings, lang: Locale): Line[] {
  const L = LABELS[lang];
  const out: Line[] = [{ kind: 'name', text: resume.contact.fullName }, { kind: 'line', text: resume.contact.jobTitle }, { kind: 'line', text: contactRows(resume.contact).map((r) => r.value).join(' | ') }];
  for (const s of visibleSections(resume)) {
    if (SHAPE[s.kind] === 'signature') continue;
    out.push({ kind: 'heading', text: sectionTitle(s, lang) });
    lines(s.text).forEach((text) => out.push({ kind: BULLETED.includes(s.kind) ? 'bullet' : 'line', text: plain(text) }));
    const entries = s.entries.filter((e) => !e.hidden && (e.title || e.org || e.link));
    if (SHAPE[s.kind] === 'tags') out.push({ kind: 'line', text: entries.map((e) => plain(e.title)).join(', ') });
    else if (SHAPE[s.kind] === 'levels') entries.forEach((e) => out.push({ kind: 'line', text: [e.title, levelText(e.level, lang)].filter(Boolean).join(': ') }));
    else if (SHAPE[s.kind] === 'links') entries.forEach((e) => out.push({ kind: 'line', text: [e.title, e.link].filter(Boolean).join(': ') }));
    else entries.forEach((e) => {
      out.push({ kind: 'role', text: [plain(e.title), dateRange(e, L.present, settings.dates, lang)].filter(Boolean).join(' | ') });
      if (e.org || e.city || e.link) out.push({ kind: 'line', text: [e.org, e.city, e.link].filter(Boolean).join(', ') });
      lines(e.text).forEach((text) => out.push({ kind: BULLETED.includes(s.kind) ? 'bullet' : 'line', text: plain(text) }));
    });
  }
  if (resume.clause.trim()) out.push({ kind: 'line', text: resume.clause.trim() });
  return out.filter((l) => l.text.trim());
}
export const plainText = (resume: Resume, settings: Settings, lang: Locale) =>
  textLines(resume, settings, lang).map((l) => (l.kind === 'heading' ? `\n${l.text.toUpperCase()}` : l.kind === 'bullet' ? `- ${l.text}` : l.text)).join('\n').trim() + '\n';
