'use client';
/* Left panel: the outline of the document and the form of one section.
   SortList: A list whose rows are reordered by dragging the handle or with the arrow keys on it. */
import { useEffect, useRef, useState } from 'react';
import type { ContactKey, Entry, Kind, Section } from '@/lib/model';
import { BULLETED, CONTACT_KEYS, emptyEntry, KINDS, lines, makeSection, SHAPE } from '@/lib/model';
import { LABELS, levelText, sectionTitle } from '@/lib/labels';
import { mapEntry, mapSection, nudge, placeEntry, placeSection } from '@/lib/ops';
import { CLAUSE } from '@/content/person';
import { Icon, type IconName } from '../ui/icons';
import { Area, Button, Check, Field, IconButton, Menu, Select } from '../ui/kit';
import { useEditor } from './context';
import { IdeasButton } from './Ideas';

export const KIND_ICON: Record<Kind, IconName> = {
  summary: 'text', experience: 'case', education: 'cap', skills: 'tools', languages: 'speech', projects: 'design', certificates: 'medal', courses: 'book', awards: 'cup', publications: 'file', volunteering: 'heart',
  references: 'user', interests: 'star', licences: 'car', links: 'link', qr: 'qr', signature: 'edit', list: 'list', timeline: 'history', text: 'text', tags: 'tag',
};

function SortList({ ids, onMove, label, render }: { ids: string[]; onMove: (id: string, before: string | null) => void; label: string; render: (id: string, handle: React.ReactNode) => React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [over, setOver] = useState<{ id: string; at: number } | null>(null);
  const start = (e: React.PointerEvent, id: string) => {
    e.preventDefault();
    let at = -1;
    const move = (ev: PointerEvent) => {
      const rows = [...list.current!.children] as HTMLElement[];
      at = rows.findIndex((r) => { const b = r.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; });
      if (at < 0) at = rows.length;
      setOver({ id, at });
    };
    const up = (ev: PointerEvent) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      setOver(null);
      if (at >= 0 && ev.type === 'pointerup') onMove(id, ids[at] ?? null);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  return (
    <ul ref={list} className="sort">
      {ids.map((id, i) => (
        <li key={id} data-over={over?.at === i || undefined} data-over-end={(over?.at === ids.length && i === ids.length - 1) || undefined} data-drag={over?.id === id || undefined}>
          {render(id, (
            <button type="button" className="handle" aria-label={label} onPointerDown={(e) => start(e, id)} onKeyDown={(e) => {
              if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
              e.preventDefault();
              const j = e.key === 'ArrowUp' ? i - 1 : i + 2;
              if (j >= 0 && j <= ids.length) onMove(id, ids[j] ?? null);
              const button = e.currentTarget;
              requestAnimationFrame(() => button.focus());
            }}><Icon name="grip" /></button>
          ))}
        </li>
      ))}
    </ul>
  );
}

export function Outline() {
  const ed = useEditor();
  const { t, doc: { resume }, lang } = ed;
  const has = (k: Kind) => resume.sections.some((s) => s.kind === k);
  const add = (kind: Kind) => {
    const section = makeSection(kind, { entries: ['timeline', 'tags', 'levels', 'links'].includes(SHAPE[kind]) ? [emptyEntry()] : [], title: ['list', 'text', 'tags', 'timeline'].includes(kind) ? (ed.lang === 'pl' ? 'Nowa sekcja' : 'New section') : '' });
    ed.setResume((r) => ({ ...r, sections: [...r.sections, section] }), false);
    ed.openForm(section.id);
    ed.select({ type: 'section', id: section.id });
  };
  const usual = KINDS.filter((k) => !['list', 'timeline', 'text', 'tags'].includes(k));
  const own: [Kind, string, string][] = [['list', t('List of points', 'Lista punktów'), t('One point per line', 'Jeden punkt w wierszu')], ['timeline', t('Entries with dates', 'Wpisy z datami'), t('Title, place, dates, points', 'Tytuł, miejsce, daty, punkty')], ['text', t('Plain text', 'Zwykły tekst'), t('One or more paragraphs', 'Jeden lub kilka akapitów')], ['tags', t('Tags', 'Etykiety'), t('Short words side by side', 'Krótkie hasła obok siebie')]];
  return (
    <div className="pad toc">
      <h2 className="ptitle">{t('Top of the sheet', 'Góra kartki')}</h2>
      <button type="button" className={`row first photocard ${resume.photo.src ? 'has' : ''}`} onClick={() => ed.openPhoto()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) ed.openPhoto(f); }}>
        <Icon name="photo" /><span>{resume.photo.src ? t('Photo', 'Zdjęcie') : t('Add a photo', 'Dodaj zdjęcie')}</span>
        {resume.photo.src ? <img src={resume.photo.src} alt="" width={30} height={38} /> : <small>JPG, PNG</small>}
      </button>
      <button type="button" className="row first" onClick={() => { ed.openForm('contact'); ed.select({ type: 'header' }); }}><Icon name="user" /><span>{t('Name and contact', 'Nazwisko i kontakt')}</span></button>
      <h2 className="ptitle">{t('Sections', 'Sekcje')}</h2>
      <SortList ids={resume.sections.map((s) => s.id)} label={t('Move: drag or use the arrow keys', 'Przenieś: przeciągnij lub użyj strzałek')} onMove={(id, before) => ed.setResume((r) => placeSection(r, id, before), false)}
        render={(id, handle) => {
          const s = resume.sections.find((x) => x.id === id)!;
          const n = s.entries.filter((e) => e.title || e.org).length;
          return (
            <div className={`row ${s.hidden ? 'off' : ''} ${ed.selected?.type === 'section' && ed.selected.id === id ? 'cur' : ''}`}>
              {handle}
              <button type="button" className="name" onClick={() => { ed.openForm(id); ed.select({ type: 'section', id }); }}><Icon name={KIND_ICON[s.kind]} /><span>{sectionTitle(s, lang)}</span>{n > 0 && <small>{n}</small>}</button>
              <button type="button" className="mini eye" aria-pressed={s.hidden} aria-label={`${s.hidden ? t('Show', 'Pokaż') : t('Hide', 'Ukryj')}: ${sectionTitle(s, lang)}`} onClick={() => ed.setResume((r) => mapSection(r, id, (x) => ({ ...x, hidden: !x.hidden })), false)}><Icon name={s.hidden ? 'eyeOff' : 'eye'} /></button>
            </div>
          );
        }} />
      <div className="addsec">
        <Menu label={t('Add a section', 'Dodaj sekcję')} button={(p) => <Button {...p} icon="plus" size={40}>{t('Add a section', 'Dodaj sekcję')}</Button>}
          items={[...usual.filter((k) => !has(k)).map((k) => ({ label: LABELS[ed.uiLang].sections[k], icon: KIND_ICON[k], onPick: () => add(k) })), { group: t('Your own section', 'Własna sekcja') }, ...own.map(([k, label, hint]) => ({ label, hint, icon: KIND_ICON[k], onPick: () => add(k) }))]} />
      </div>
      <h2 className="ptitle">{t('Foot of the sheet', 'Dół kartki')}</h2>
      <button type="button" className="row first" onClick={() => ed.openForm('clause')}><Icon name="shield" /><span>{t('Consent clause', 'Klauzula RODO')}</span><small>{resume.clause ? t('on', 'jest') : t('off', 'brak')}</small></button>
    </div>
  );
}

function ContactForm() {
  const { t, doc: { resume: { contact } }, setResume, uiLang, openPhoto } = useEditor();
  const put = (key: string, value: string) => setResume((r) => ({ ...r, contact: { ...r.contact, [key]: value } }));
  const badMail = contact.email.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(contact.email.trim());
  const type: Partial<Record<ContactKey, string>> = { email: 'email', phone: 'tel' };
  return (
    <>
      <Field label={t('First and last name', 'Imię i nazwisko')} value={contact.fullName} onChange={(v) => put('fullName', v)} autoComplete="name" />
      <Field label={t('Job title', 'Stanowisko')} hint={t('The one from the advert, if it is true of you', 'Takie jak w ogłoszeniu, jeśli jest prawdziwe')} value={contact.jobTitle} onChange={(v) => put('jobTitle', v)} />
      {CONTACT_KEYS.map((k) => <Field key={k} label={LABELS[uiLang].fields[k]} type={type[k] ?? 'text'} inputMode={k === 'phone' ? 'tel' : k === 'email' ? 'email' : undefined} value={contact[k]} onChange={(v) => put(k, v)} error={k === 'email' && badMail ? t('This is not a complete e-mail address', 'To nie jest pełny adres e-mail') : undefined} />)}
      <Button icon="photo" size={40} onClick={() => openPhoto()}>{t('Photo', 'Zdjęcie')}</Button>
    </>
  );
}

function DateFields({ e, change }: { e: Entry; change: (c: Partial<Entry>) => void }) {
  const { t, lang } = useEditor();
  return (
    <>
      <div className="two">
        <Field label={t('From', 'Od')} placeholder="03.2022" value={e.from} onChange={(from) => change({ from })} />
        <Field label={t('To', 'Do')} placeholder="02.2025" value={e.current ? LABELS[lang].present : e.to} disabled={e.current} onChange={(to) => change({ to })} />
      </div>
      <Check label={t('Still here', 'Nadal trwa')} checked={e.current} onChange={(current) => change({ current })} />
    </>
  );
}
function entryLabels(kind: Kind, t: (en: string, pl: string) => string): [title: string, org: string] {
  const m: Partial<Record<Kind, [string, string]>> = {
    experience: [t('Position', 'Stanowisko'), t('Company', 'Firma')], education: [t('Course or degree', 'Kierunek lub tytuł'), t('School', 'Szkoła')], projects: [t('Project', 'Projekt'), t('For whom', 'Dla kogo')],
    certificates: [t('Certificate', 'Certyfikat'), t('Issued by', 'Wydawca')], courses: [t('Course', 'Kurs'), t('Organiser', 'Organizator')], awards: [t('Award', 'Nagroda'), t('Awarded by', 'Przyznana przez')],
    publications: [t('Title', 'Tytuł'), t('Journal or publisher', 'Czasopismo lub wydawca')], volunteering: [t('Role', 'Rola'), t('Organisation', 'Organizacja')], references: [t('Person', 'Osoba'), t('Position and company', 'Stanowisko i firma')],
  };
  return m[kind] ?? [t('Title', 'Tytuł'), t('Place', 'Miejsce')];
}
export function EntryForm({ entry: e, kind, brief }: { entry: Entry; kind: Kind; brief?: boolean }) {
  const { t, setResume } = useEditor();
  const change = (c: Partial<Entry>) => setResume((r) => mapEntry(r, e.id, (x) => ({ ...x, ...c })));
  const [title, org] = entryLabels(kind, t);
  return (
    <div className="stack">
      {!brief && <><Field label={title} value={e.title} onChange={(v) => change({ title: v })} /><Field label={org} value={e.org} onChange={(v) => change({ org: v })} /></>}
      {kind !== 'references' && <DateFields e={e} change={change} />}
      <div className="two">
        <Field label={t('Town', 'Miejscowość')} value={e.city} onChange={(city) => change({ city })} />
        <Field label={t('Link', 'Link')} placeholder="example.com" value={e.link} onChange={(link) => change({ link })} />
      </div>
      {!brief && <Area label={BULLETED.includes(kind) ? t('Points, one per line', 'Punkty, każdy w osobnym wierszu') : t('Note', 'Opis')} rows={BULLETED.includes(kind) ? 6 : 3} value={e.text} onChange={(text) => change({ text })}
        hint={BULLETED.includes(kind) ? t('Start with a verb, end with a result. **bold** and *italic* work.', 'Zacznij od czasownika, skończ efektem. Działa **pogrubienie** i *kursywa*.') : undefined} />}
    </div>
  );
}

function SignaturePad({ section }: { section: Section }) {
  const { t, setResume } = useEditor();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext('2d')!;
    g.lineWidth = 3.2; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#1b2a4a';
    let on = false;
    const at = (e: PointerEvent) => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * (c.width / b.width), (e.clientY - b.top) * (c.height / b.height)] as const; };
    const down = (e: PointerEvent) => { on = true; c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...at(e)); };
    const move = (e: PointerEvent) => { if (!on) return; g.lineTo(...at(e)); g.stroke(); };
    const up = () => { if (!on) return; on = false; const text = c.toDataURL('image/png'); setResume((r) => mapSection(r, section.id, (s) => ({ ...s, text })), false); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up);
    return () => { c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); };
  }, [section.id, setResume]);
  return (
    <div className="field">
      <span className="lab">{t('Sign here with a finger or the mouse', 'Podpisz się palcem lub myszą')}</span>
      <canvas ref={canvas} width={600} height={200} className="sigpad" aria-label={t('Signature field', 'Pole podpisu')} />
      <Button size={36} icon="trash" onClick={() => { const c = canvas.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); setResume((r) => mapSection(r, section.id, (s) => ({ ...s, text: '' })), false); }}>{t('Clear', 'Wyczyść')}</Button>
      <span className="hint">{t('Without a drawing the sheet prints a line to sign by hand.', 'Bez rysunku na kartce zostaje linia na podpis odręczny.')}</span>
    </div>
  );
}

function SectionForm({ section: s }: { section: Section }) {
  const ed = useEditor();
  const { t, setResume, lang } = ed;
  const shape = SHAPE[s.kind];
  const [open, setOpen] = useState<string | null>(ed.selected?.type === 'entry' ? ed.selected.id : s.entries[0]?.id ?? null);
  const picked = ed.selected?.type === 'entry' && s.entries.some((e) => e.id === (ed.selected as { id: string }).id) ? ed.selected.id : null;
  const [seen, setSeen] = useState(picked);
  if (picked !== seen) { setSeen(picked); if (picked) setOpen(picked); }
  const put = (c: Partial<Section>) => setResume((r) => mapSection(r, s.id, (x) => ({ ...x, ...c })));
  const change = (id: string, c: Partial<Entry>) => setResume((r) => mapEntry(r, id, (x) => ({ ...x, ...c })));
  const drop = (id: string) => { put({ entries: s.entries.filter((e) => e.id !== id) }); ed.toast({ text: t('Deleted', 'Usunięto'), action: t('Undo', 'Cofnij'), run: ed.undo }); };
  const add = () => { const e = emptyEntry(); setResume((r) => mapSection(r, s.id, (x) => ({ ...x, entries: shape === 'timeline' ? [e, ...x.entries] : [...x.entries, e] })), false); setOpen(e.id); };
  const moveLabel = t('Move: drag or use the arrow keys', 'Przenieś: przeciągnij lub użyj strzałek');
  return (
    <>
      <Field label={t('Heading on the sheet', 'Nagłówek na kartce')} value={s.title} placeholder={LABELS[lang].sections[s.kind]} onChange={(title) => put({ title })} />
      {shape === 'text' && <Area label={BULLETED.includes(s.kind) ? t('Points, one per line', 'Punkty, każdy w osobnym wierszu') : t('Text', 'Tekst')} rows={8} value={s.text} onChange={(text) => put({ text })}
        hint={s.kind === 'summary' ? t(`${s.text.length} characters. 300 to 600 read best.`, `Znaków: ${s.text.length}. Najlepiej czyta się od 300 do 600.`) : undefined} />}
      {(s.kind === 'summary' || (shape === 'text' && BULLETED.includes(s.kind))) && <div><IdeasButton section={s} /></div>}
      {shape === 'qr' && <Field label={t('Address the code opens', 'Adres, który otwiera kod')} placeholder="portfolio.example.com" value={s.text} onChange={(text) => put({ text })} hint={t('A portfolio or profile. The code is drawn on this device.', 'Portfolio lub profil. Kod powstaje na tym urządzeniu.')} />}
      {shape === 'signature' && <SignaturePad section={s} />}
      {(shape === 'timeline' || shape === 'links') && (
        <>
          <Button icon="plus" size={40} onClick={add}>{t('Add an entry', 'Dodaj wpis')}</Button>
          <SortList ids={s.entries.map((e) => e.id)} label={moveLabel} onMove={(id, before) => setResume((r) => placeEntry(r, id, s.id, before), false)} render={(id, handle) => {
            const e = s.entries.find((x) => x.id === id)!;
            const name = e.title || e.org || t('New entry', 'Nowy wpis');
            return (
              <div className={`card ${e.hidden ? 'off' : ''}`}>
                <div className="row">{handle}
                  <button type="button" className="name" aria-expanded={open === id} onClick={() => { setOpen(open === id ? null : id); ed.select({ type: 'entry', id }); }}><span>{name}</span><Icon name={open === id ? 'up' : 'down'} className="go" /></button>
                  <Menu label={name} button={(p) => <button {...p} type="button" className="mini" aria-label={`${t('More', 'Więcej')}: ${name}`}><Icon name="more" /></button>} items={[
                    { label: e.hidden ? t('Show on the sheet', 'Pokaż na kartce') : t('Hide', 'Ukryj'), icon: e.hidden ? 'eye' : 'eyeOff', onPick: () => change(id, { hidden: !e.hidden }) },
                    { label: t('Move up', 'Wyżej'), icon: 'up', onPick: () => setResume((r) => nudge(r, { type: 'entry', id }, -1), false) }, { label: t('Move down', 'Niżej'), icon: 'down', onPick: () => setResume((r) => nudge(r, { type: 'entry', id }, 1), false) },
                    'sep', { label: t('Delete', 'Usuń'), icon: 'trash', danger: true, onPick: () => drop(id) }]} />
                </div>
                {open === id && <div className="inner">{shape === 'links' ? <div className="stack"><Field label={t('Name', 'Nazwa')} value={e.title} onChange={(title) => change(id, { title })} /><Field label={t('Address', 'Adres')} placeholder="github.com/name" value={e.link} onChange={(link) => change(id, { link })} /></div> : <EntryForm entry={e} kind={s.kind} />}{['experience', 'volunteering', 'projects'].includes(s.kind) && <div className="under"><IdeasButton section={s} entry={e} /></div>}</div>}
              </div>
            );
          }} />
        </>
      )}
      {(shape === 'tags' || shape === 'levels') && (
        <>
          <QuickAdd label={shape === 'levels' ? t('Add a language', 'Dodaj język') : t('Add, separate with commas', 'Dodaj, oddzielaj przecinkami')} list={s.kind === 'licences' ? ['AM', 'A1', 'A2', 'A', 'B1', 'B', 'B+E', 'C', 'C+E', 'D', 'T', t('Forklift (UDT)', 'Wózki widłowe (UDT)')] : undefined}
            onAdd={(names) => setResume((r) => mapSection(r, s.id, (x) => ({ ...x, entries: [...x.entries.filter((e) => e.title.trim()), ...names.map((title) => emptyEntry({ title }))] })), false)} />
          <SortList ids={s.entries.map((e) => e.id)} label={moveLabel} onMove={(id, before) => setResume((r) => placeEntry(r, id, s.id, before), false)} render={(id, handle) => {
            const e = s.entries.find((x) => x.id === id)!;
            return (
              <div className="tagrow">{handle}
                <Field hideLabel label={t('Name', 'Nazwa')} value={e.title} onChange={(title) => change(id, { title })} />
                {shape === 'levels' && <div style={{ width: 104 }}><Select hideLabel label={`${t('Level', 'Poziom')}: ${e.title}`} value={String(e.level)} onChange={(v) => change(id, { level: Number(v) })} options={[0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: n ? levelText(n, ed.uiLang) : t('no level', 'bez poziomu') }))} /></div>}
                {s.kind === 'skills' && ed.doc.settings.levels !== 'text' && <div style={{ width: 72 }}><Select hideLabel label={`${t('Level', 'Poziom')}: ${e.title}`} value={String(e.level)} onChange={(v) => change(id, { level: Number(v) })} options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: n ? `${n}/5` : '–' }))} /></div>}
                <button type="button" className="mini" aria-label={`${t('Delete', 'Usuń')}: ${e.title}`} onClick={() => drop(id)}><Icon name="close" /></button>
              </div>
            );
          }} />
          {s.kind === 'skills' && <IdeasButton section={s} />}
          {shape === 'levels' && <p className="note">{t('Choose dots or a bar for levels under Design, Details.', 'Kropki lub pasek zamiast tekstu wybierzesz w: Wygląd, Detale.')}</p>}
        </>
      )}
    </>
  );
}
function QuickAdd({ label, onAdd, list }: { label: string; onAdd: (names: string[]) => void; list?: string[] }) {
  const { t } = useEditor();
  const [text, setText] = useState('');
  const go = () => { const names = lines(text.replace(/[,;]/g, '\n')); if (names.length) { onAdd(names); setText(''); } };
  return (
    <form className="quick" onSubmit={(e) => { e.preventDefault(); go(); }}>
      <Field label={label} value={text} onChange={setText} list={list} />
      <Button icon="plus" type="submit" aria-label={t('Add', 'Dodaj')} />
    </form>
  );
}

export function FormPanel({ id }: { id: string }) {
  const ed = useEditor();
  const { t, doc: { resume }, lang } = ed;
  const section = resume.sections.find((s) => s.id === id);
  if (id !== 'contact' && id !== 'clause' && !section) return <Outline />;
  const title = id === 'contact' ? t('Name and contact', 'Nazwisko i kontakt') : id === 'clause' ? t('Consent clause', 'Klauzula RODO') : sectionTitle(section!, lang);
  return (
    <div className="pad">
      <div className="formhead"><IconButton icon="back" kind="quiet" size={36} label={t('All sections', 'Wszystkie sekcje')} onClick={() => ed.openForm(null)} /><h2>{title}</h2></div>
      <div className="stack">
        {id === 'contact' ? <ContactForm /> : id === 'clause' ? (
          <>
            <Area label={t('Text under the CV', 'Tekst pod CV')} rows={8} value={resume.clause} onChange={(clause) => ed.setResume((r) => ({ ...r, clause }))} />
            <Button size={40} onClick={() => ed.setResume((r) => ({ ...r, clause: CLAUSE.pl }), false)}>{t('Insert the Polish clause', 'Wstaw standardową klauzulę')}</Button>
            <p className="note">{t('Employers in Poland often ask for it. Elsewhere leave it empty.', 'Jeśli pracodawca podaje w ogłoszeniu własną treść, wklej ją zamiast tej. Do firm spoza Polski zostaw puste pole.')}</p>
          </>
        ) : <SectionForm key={id} section={section!} />}
      </div>
    </div>
  );
}
