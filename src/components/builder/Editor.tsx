'use client';
/* The forms for the chosen section; every change goes up as a new document. */
import type { CvDoc, Letter, Locale, Resume, SectionKey } from '@/lib/model';
import { descriptionLines, emptyEducation, emptyExperience, emptyLanguage, emptyProject, emptySkill } from '@/lib/model';
import { coachLine, PATTERNS, type LineIssue } from '@/lib/coach';
import { move } from '@/lib/history';
import { fieldId } from '@/lib/robot';
import { ROUTES } from '@/lib/routes';
import { CLAUSE } from '@/content/person';
import { fill, type Strings } from '@/content/builder';
import { Field, IconButton, Sortable } from './ui';

export type Change = (fn: (doc: CvDoc) => CvDoc, merge?: boolean) => void;

export type EditorProps = { doc: CvDoc; change: Change; lang: Locale; s: Strings };

const ISSUE_KEY: Record<LineIssue, keyof Strings> = { verb: 'issueVerb', number: 'issueNumber', long: 'issueLong', short: 'issueShort', placeholder: 'issuePlaceholder' };

function Coach({ text, lang, s, onPattern }: { text: string; lang: Locale; s: Strings; onPattern: (line: string) => void }) {
  const lines = descriptionLines(text);
  return (
    <div className="mt-2 text-xs">
      {lines.length > 0 && (
        <ul aria-label={s.coach} className="mb-2 space-y-1">
          {lines.map((line, i) => {
            const issues = coachLine(line, lang);
            return (
              <li key={i} className="flex gap-2">
                <span className={`shrink-0 font-semibold ${issues.length ? 'text-saffron' : 'text-verdigris'}`}>{fill(s.coachLine, { n: i + 1 })}</span>
                <span className="text-ink-3">{issues.length ? issues.map((x) => s[ISSUE_KEY[x]]).join(', ') : s.coachOk}</span>
              </li>
            );
          })}
        </ul>
      )}
      <label className="block">
        <span className="sr-only">{s.pattern}</span>
        <select className="field !min-h-11 !py-1.5 !text-sm" value="" onChange={(e) => e.target.value && onPattern(e.target.value)}>
          <option value="">{s.pattern}…</option>
          {PATTERNS[lang].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </label>
    </div>
  );
}

type ListKey = 'experience' | 'education' | 'projects' | 'skills' | 'languages';

function EntryList<K extends ListKey>({ listKey, make, addLabel, title, children, doc, change, s }: EditorProps & {
  listKey: K;
  make: () => Resume[K][number];
  addLabel: string;
  title: (item: Resume[K][number]) => string;
  children: (item: Resume[K][number], set: (patch: Partial<Resume[K][number]>) => void) => React.ReactNode;
}) {
  const items = doc.resume[listKey] as Resume[K][number][];
  const setList = (next: (list: Resume[K][number][]) => Resume[K][number][], merge = true) =>
    change((d) => ({ ...d, resume: { ...d.resume, [listKey]: next(d.resume[listKey] as Resume[K][number][]) } }), merge);
  const name = (item: Resume[K][number]) => title(item) || s.untitled;
  return (
    <>
      <Sortable
        className="space-y-3"
        items={items}
        keyOf={(item) => item.id}
        label={(item) => fill(s.drag, { name: name(item) })}
        onMove={(a, b) => setList((list) => move(list, a, b), false)}
        render={(item, index, handle) => (
          <div className="card p-3">
            <div className="mb-2 flex items-center gap-1">
              {handle}
              <h3 className="min-w-0 flex-1 truncate font-semibold text-ink">{name(item)}</h3>
              <IconButton icon="up" label={s.moveUp} disabled={index === 0} onClick={() => setList((l) => move(l, index, index - 1), false)} />
              <IconButton icon="down" label={s.moveDown} disabled={index === items.length - 1} onClick={() => setList((l) => move(l, index, index + 1), false)} />
              <IconButton icon="trash" label={`${s.remove}: ${name(item)}`} onClick={() => setList((l) => l.filter((x) => x.id !== item.id), false)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {children(item, (patch) => setList((list) => list.map((x) => (x.id === item.id ? { ...x, ...patch } : x))))}
            </div>
          </div>
        )}
      />
      <button type="button" className="btn mt-3 w-full" onClick={() => setList((l) => [...l, make()], false)}>{addLabel}</button>
    </>
  );
}

const wide = 'col-span-2';

export function SectionEditor({ section, doc, change, lang, s }: EditorProps & { section: 'contact' | 'clause' | SectionKey }) {
  const common = { doc, change, lang, s };
  const { resume } = doc;
  const setResume = (patch: Partial<Resume>) => change((d) => ({ ...d, resume: { ...d.resume, ...patch } }));

  if (section === 'contact') {
    const keys = ['fullName', 'jobTitle', 'email', 'phone', 'location', 'website', 'linkedin', 'github'] as const;
    const auto = { fullName: 'name', jobTitle: 'organization-title', email: 'email', phone: 'tel', location: 'address-level2', website: 'url', linkedin: 'off', github: 'off' };
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {keys.map((key) => (
          <Field key={key} id={fieldId('contact', key)} label={s[key]} value={resume.contact[key]} autoComplete={auto[key]} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
            onChange={(value) => change((d) => ({ ...d, resume: { ...d.resume, contact: { ...d.resume.contact, [key]: value } } }))} />
        ))}
      </div>
    );
  }
  if (section === 'summary') return <Field id="f-summary" area rows={7} label={s.summaryLabel} value={resume.summary} onChange={(summary) => setResume({ summary })} />;
  if (section === 'clause') {
    return (
      <div className="space-y-3">
        <Field id="f-clause" area rows={6} label={s.clauseLabel} value={resume.clause} onChange={(clause) => setResume({ clause })} />
        <button type="button" className="btn" onClick={() => setResume({ clause: CLAUSE.pl })}>{s.clauseInsert}</button>
        <p><a className="link" href={`${ROUTES.guides[lang]}${lang === 'pl' ? 'klauzula-do-cv' : 'cv-consent-clause-poland'}/`}>{s.clauseGuide}</a></p>
      </div>
    );
  }
  if (section === 'experience') {
    return (
      <EntryList {...common} listKey="experience" make={emptyExperience} addLabel={s.addEntry} title={(e) => [e.role, e.company].filter(Boolean).join(', ')}>
        {(e, set) => (
          <>
            <div className={wide}><Field id={fieldId(e.id, 'role')} label={s.role} value={e.role} onChange={(role) => set({ role })} /></div>
            <div className={wide}><Field id={fieldId(e.id, 'company')} label={s.company} value={e.company} onChange={(company) => set({ company })} /></div>
            <Field id={fieldId(e.id, 'from')} label={s.from} value={e.from} placeholder="03.2022" onChange={(from) => set({ from })} />
            <Field id={fieldId(e.id, 'to')} label={s.to} value={e.to} disabled={e.current} onChange={(to) => set({ to })} />
            <label className={`${wide} flex min-h-11 items-center gap-2 text-sm`}>
              <input type="checkbox" className="size-5 accent-saffron" checked={e.current} onChange={(event) => set({ current: event.target.checked })} />
              {s.current}
            </label>
            <div className={wide}>
              <Field id={fieldId(e.id, 'description')} area label={s.duties} value={e.description} onChange={(description) => set({ description })} />
              <Coach text={e.description} lang={lang} s={s} onPattern={(line) => set({ description: [e.description.trimEnd(), line].filter(Boolean).join('\n') })} />
            </div>
          </>
        )}
      </EntryList>
    );
  }
  if (section === 'education') {
    return (
      <EntryList {...common} listKey="education" make={emptyEducation} addLabel={s.addSchool} title={(e) => e.course || e.school}>
        {(e, set) => (
          <>
            <div className={wide}><Field id={fieldId(e.id, 'course')} label={s.course} value={e.course} onChange={(course) => set({ course })} /></div>
            <div className={wide}><Field id={fieldId(e.id, 'school')} label={s.school} value={e.school} onChange={(school) => set({ school })} /></div>
            <Field id={fieldId(e.id, 'from')} label={s.from} value={e.from} onChange={(from) => set({ from })} />
            <Field id={fieldId(e.id, 'to')} label={s.to} value={e.to} onChange={(to) => set({ to })} />
            <div className={wide}><Field id={fieldId(e.id, 'description')} label={s.note} value={e.description} onChange={(description) => set({ description })} /></div>
          </>
        )}
      </EntryList>
    );
  }
  if (section === 'projects') {
    return (
      <EntryList {...common} listKey="projects" make={emptyProject} addLabel={s.addProject} title={(e) => e.name}>
        {(e, set) => (
          <>
            <div className={wide}><Field id={fieldId(e.id, 'name')} label={s.projectName} value={e.name} onChange={(name) => set({ name })} /></div>
            <div className={wide}><Field id={fieldId(e.id, 'link')} label={s.link} value={e.link} onChange={(link) => set({ link })} /></div>
            <div className={wide}><Field id={fieldId(e.id, 'description')} area rows={3} label={s.projectDesc} value={e.description} onChange={(description) => set({ description })} /></div>
          </>
        )}
      </EntryList>
    );
  }
  if (section === 'skills') {
    return (
      <EntryList {...common} listKey="skills" make={emptySkill} addLabel={s.addSkill} title={(e) => e.name}>
        {(e, set) => (
          <>
            <Field id={fieldId(e.id, 'name')} label={s.skill} value={e.name} onChange={(name) => set({ name })} />
            <Field id={fieldId(e.id, 'level')} type="number" label={s.level} value={String(e.level)} onChange={(v) => set({ level: Math.min(5, Math.max(1, Number(v) || 1)) })} />
          </>
        )}
      </EntryList>
    );
  }
  if (section === 'languages') {
    return (
      <EntryList {...common} listKey="languages" make={emptyLanguage} addLabel={s.addLanguage} title={(e) => e.name}>
        {(e, set) => (
          <>
            <Field id={fieldId(e.id, 'name')} label={s.language} value={e.name} onChange={(name) => set({ name })} />
            <Field id={fieldId(e.id, 'level')} label={s.languageLevel} value={e.level} onChange={(level) => set({ level })} />
          </>
        )}
      </EntryList>
    );
  }
  const custom = resume.custom.find((c) => `custom:${c.id}` === section);
  if (!custom) return null;
  const set = (patch: { title?: string; body?: string }) => setResume({ custom: resume.custom.map((c) => (c.id === custom.id ? { ...c, ...patch } : c)) });
  return (
    <div className="space-y-3">
      <Field id={fieldId(custom.id, 'title')} label={s.sectionName} value={custom.title} onChange={(title) => set({ title })} />
      <Field id={fieldId(custom.id, 'body')} area rows={6} label={s.lines} value={custom.body} onChange={(body) => set({ body })} />
      <button type="button" className="btn" onClick={() => change((d) => ({ ...d, resume: { ...d.resume, custom: d.resume.custom.filter((c) => c.id !== custom.id) } }), false)}>
        {s.removeSection}
      </button>
    </div>
  );
}

const LETTER_PATTERN: Record<Locale, Partial<Letter>> = {
  en: { greeting: 'Dear hiring team,', body: 'I am applying for the [role] at [company]. I noticed [something specific about them].\nIn my current role I [did what], which [result].\nYou ask for [requirement from the advert]. I have [your evidence].\nI can start [when] and would be glad to talk.', closing: 'Kind regards,' },
  pl: { greeting: 'Szanowni Państwo,', body: 'Ubiegam się o stanowisko [nazwa] w firmie [nazwa firmy]. Zwróciło moją uwagę [coś konkretnego o firmie].\nW obecnej pracy [co zrobiłeś], dzięki czemu [efekt].\nPiszą Państwo o [wymaganie z ogłoszenia]. Mam [Twój dowód].\nMogę zacząć [kiedy] i chętnie porozmawiam.', closing: 'Z poważaniem,' },
};

export function LetterEditor({ doc, change, lang, s }: EditorProps) {
  const set = (patch: Partial<Letter>, merge = true) => change((d) => ({ ...d, letter: { ...d.letter, ...patch } }), merge);
  const fields = [['city', s.city], ['date', s.date], ['recipient', s.recipient], ['company', s.letterCompany]] as const;
  return (
    <div className="space-y-3">
      {!doc.letter.body.trim() && <button type="button" className="btn w-full" onClick={() => set(LETTER_PATTERN[lang], false)}>{s.letterStart}</button>}
      <div className="grid grid-cols-2 gap-3">
        {fields.map(([key, label]) => <Field key={key} id={`l-${key}`} label={label} value={doc.letter[key]} onChange={(v) => set({ [key]: v })} />)}
      </div>
      <Field id="l-subject" label={s.subject} value={doc.letter.subject} onChange={(subject) => set({ subject })} />
      <Field id="l-greeting" label={s.greeting} value={doc.letter.greeting} onChange={(greeting) => set({ greeting })} />
      <Field id="l-body" area rows={12} label={s.body} value={doc.letter.body} onChange={(body) => set({ body })} />
      <Field id="l-closing" label={s.closing} value={doc.letter.closing} onChange={(closing) => set({ closing })} />
    </div>
  );
}
