'use client';
/* Shows what was recognised in an imported PDF so the person decides what to keep. */
import { useState } from 'react';
import type { Resume } from '@/lib/model';
import { emptyResume } from '@/lib/model';
import type { ParsedCv } from '@/lib/parseCv';
import type { PdfImport } from '../importPdf';
import type { Strings } from '@/content/builder';
import { Dialog } from './ui';

type Key = 'contact' | 'summary' | 'experience' | 'education' | 'skills' | 'languages';

export function ImportReview({ data, parsed, s, onClose, onCreate }: { data: PdfImport; parsed: ParsedCv; s: Strings; onClose: () => void; onCreate: (resume: Resume) => void }) {
  const previews: [Key, string, string[]][] = [
    ['contact', s.contact, Object.values(data.contact).filter(Boolean) as string[]],
    ['summary', s.w_summary, parsed.summary ? [parsed.summary] : []],
    ['experience', s.w_experience, parsed.experience.map((e) => [e.role, e.company, [e.from, e.current ? '…' : e.to].filter(Boolean).join(' – ')].filter(Boolean).join(' · '))],
    ['education', s.w_education, parsed.education.map((e) => [e.course, e.school].filter(Boolean).join(' · '))],
    ['skills', s.w_skills, parsed.skills.length ? [parsed.skills.map((x) => x.name).join(', ')] : []],
    ['languages', s.w_languages, parsed.languages.map((l) => `${l.name} ${l.level}`)],
  ];
  const [off, setOff] = useState<Key[]>([]);

  function create() {
    const base = emptyResume();
    const keep = (key: Key) => !off.includes(key);
    const pick = <T,>(key: Key, found: T[], fallback: T[]) => (keep(key) && found.length ? found : fallback);
    onCreate({
      ...base,
      contact: keep('contact') ? { ...base.contact, ...data.contact } : base.contact,
      summary: keep('summary') ? parsed.summary : '',
      experience: pick('experience', parsed.experience, base.experience),
      education: pick('education', parsed.education, base.education),
      skills: pick('skills', parsed.skills, base.skills),
      languages: pick('languages', parsed.languages, base.languages),
    });
  }

  return (
    <Dialog title={s.review} onClose={onClose} closeLabel={s.cancel}>
      <p className="mb-3 text-sm">{s.reviewNote}</p>
      <ul className="space-y-2">
        {previews.map(([key, title, lines]) => (
          <li key={key} className="border-b border-line pb-2">
            <label className="flex min-h-11 items-center gap-2 font-semibold capitalize text-ink">
              <input type="checkbox" className="size-5 accent-saffron" disabled={!lines.length} checked={!!lines.length && !off.includes(key)}
                onChange={() => setOff((o) => (o.includes(key) ? o.filter((x) => x !== key) : [...o, key]))} />
              {title}
            </label>
            {lines.length ? lines.map((line, i) => <p key={i} className="pl-7 text-sm break-words">{line}</p>) : <p className="pl-7 text-sm text-ink-3">{s.nothing}</p>}
          </li>
        ))}
      </ul>
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">{s.rawText}</summary>
        <pre className="max-h-60 overflow-auto whitespace-pre-wrap border border-line p-2 font-mono text-xs">{data.text}</pre>
      </details>
      <button type="button" className="btn btn-hot mt-3 w-full" onClick={create}>{s.createFrom}</button>
    </Dialog>
  );
}
