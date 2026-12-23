'use client';
/* The full-screen builder: owns the CV library, its undo history, autosave, layout, import and export. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CvDoc, Locale, Resume, SectionKey } from '@/lib/model';
import { emptyResume, newId, normaliseSettings, sectionOrder, TEMPLATE_IDS, type TemplateId } from '@/lib/model';
import { addDoc, deleteDoc, duplicateDoc, LIBRARY_KEY, loadLibrary, makeDoc, parseLibrary, renameDoc, saveLibrary, updateDoc, type Library } from '@/lib/library';
import { move, push, redo, startHistory, undo, type History } from '@/lib/history';
import { plainText, robotView } from '@/lib/robot';
import { fromJsonResume, isJsonResume, toJsonResume } from '@/lib/jsonresume';
import { parseCvText, type ParsedCv } from '@/lib/parseCv';
import { otherLang, ROUTES } from '@/lib/routes';
import { BUILDER_META, builderStrings, fill } from '@/content/builder';
import { PAGE_COPY } from '@/content/pages';
import { EXAMPLES, templateSettings } from '@/content/examples';
import { toResume } from '@/content/person';
import { LABELS } from '@/lib/labels';
import { download, fileName, importJson } from '../storage';
import { readPdf, type PdfImport } from '../importPdf';
import { openPreviewWindow } from '../previewWindow';
import { Sheet } from '../cv/Sheet';
import { Letter } from '../cv/Letter';
import { Paper, paginate } from '../cv/Paper';
import { LogoMark } from '../Logo';
import { ThemeToggle } from '../ThemeToggle';
import { LetterEditor, SectionEditor, type Change } from './Editor';
import { DesignPanel, MatchPanel, RobotPanel } from './panels';
import { ImportReview } from './ImportReview';
import { Dialog, Field, Icon, IconButton, Sortable } from './ui';

type Panel = 'contact' | 'clause' | 'letter' | 'match' | 'design' | SectionKey;
type View = 'sheet' | 'robot' | 'letter';

const sample = (lang: Locale): Resume => toResume(EXAMPLES[0][lang].person, lang);

export function BuilderApp({ lang }: { lang: Locale }) {
  const s = builderStrings(lang);
  const [history, setHistory] = useState<History<Library> | null>(null);
  const [panel, setPanel] = useState<Panel>('contact');
  const [view, setView] = useState<View>('sheet');
  const [pane, setPane] = useState<'edit' | 'preview'>('edit');
  const [zoom, setZoom] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const [pages, setPages] = useState(1);
  const [saved, setSaved] = useState<'saved' | 'saving' | 'failed'>('saved');
  const [message, setMessage] = useState('');
  const [dialog, setDialog] = useState<'manage' | 'export' | null>(null);
  const [isSample, setSample] = useState(false);
  const [pdf, setPdf] = useState<{ data: PdfImport; parsed: ParsedCv } | null>(null);
  const [busy, setBusy] = useState(false);
  const jsonInput = useRef<HTMLInputElement>(null);
  const pdfInput = useRef<HTMLInputElement>(null);
  const printSource = useRef<HTMLDivElement>(null);
  const fromOtherTab = useRef<Library | null>(null);

  // Saved work and the query string are only known in the browser.
  useEffect(() => {
    let library = loadLibrary(lang, sample(lang));
    let first = false;
    try {
      first = !localStorage.getItem('cvforge:library') && !localStorage.getItem('cvforge:resume');
    } catch { /* storage blocked */ }
    if (first) library = { ...library, docs: library.docs.map((d) => ({ ...d, name: s.sampleName })) };
    const query = new URLSearchParams(window.location.search);
    const example = EXAMPLES.find((e) => e.id === query.get('example'));
    const template = query.get('template') as TemplateId | null;
    if (example) {
      // An example arrives as its own version, so nothing of the person's is overwritten.
      const doc = makeDoc(example[lang].job, toResume(example[lang].person, lang), templateSettings(example.template));
      library = first ? { activeId: doc.id, docs: [doc] } : addDoc(library, doc);
      setPane('preview');
    } else if (template && TEMPLATE_IDS.includes(template)) {
      library = updateDoc(library, library.activeId, (d) => ({ ...d, settings: templateSettings(template, d.settings) }));
      setPane('preview');
    }
    if (query.size) window.history.replaceState(null, '', window.location.pathname);
    setSample(first && !example);
    setHistory(startHistory(library));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const library = history?.present;
  const doc = library?.docs.find((d) => d.id === library.activeId);

  useEffect(() => {
    // What another tab saved is already stored; writing it back would start a loop between tabs.
    if (!library || library === fromOtherTab.current) return;
    setSaved('saving');
    let pending = true;
    const save = () => {
      if (!pending) return;
      pending = false;
      setSaved(saveLibrary(library) ? 'saved' : 'failed');
    };
    const timer = setTimeout(save, 400);
    // Only an unsaved change is flushed, so an idle tab cannot overwrite newer work on closing.
    window.addEventListener('pagehide', save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', save);
    };
  }, [library]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      const next = event.key === LIBRARY_KEY ? parseLibrary(event.newValue) : null;
      if (!next) return;
      setHistory((h) => {
        if (!h) return h;
        const activeId = next.docs.some((d) => d.id === h.present.activeId) ? h.present.activeId : next.activeId;
        fromOtherTab.current = { ...next, activeId };
        return startHistory(fromOtherTab.current);
      });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const announce = useCallback((text: string) => {
    setMessage(text);
    setTimeout(() => setMessage((m) => (m === text ? '' : m)), 5000);
  }, []);

  /** Replaces the library as one undo step; rapid typing is merged. */
  const commit = useCallback((next: (l: Library) => Library, merge = false) => {
    setHistory((h) => h && push(h, next(h.present), Date.now(), merge));
  }, []);
  const change: Change = useCallback((fn, merge = true) => {
    setSample(false);
    commit((l) => updateDoc(l, l.activeId, fn), merge);
  }, [commit]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || document.querySelector('dialog[open]')) return;
      const key = event.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      event.preventDefault();
      setHistory((h) => h && (key === 'y' || event.shiftKey ? redo(h) : undo(h)));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* What gets printed is a full-size copy of the sheet or letter, kept off screen and paginated. */
  const printNode = () => printSource.current?.querySelector<HTMLElement>('.sheet') ?? null;
  useEffect(() => {
    const before = () => {
      const source = printNode();
      if (!source) return;
      paginate(source);
      let root = document.getElementById('print-root');
      if (!root) root = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'print-root' }));
      const clone = source.cloneNode(true) as HTMLElement;
      clone.style.height = `${Math.round(parseFloat(source.style.minHeight)) - 0.3}mm`;
      root.replaceChildren(clone);
      document.body.classList.add('has-print-root');
    };
    const after = () => {
      document.body.classList.remove('has-print-root');
      document.getElementById('print-root')?.remove();
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);

  if (!history || !library || !doc) {
    return (
      <main id="main-content" className="builder-app flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="h-display title-lg">{s.h1}</h1>
        <p className="max-w-md">{BUILDER_META[lang].description}</p>
        <nav aria-label={s.sections} className="flex flex-wrap justify-center gap-2">
          {(['home', 'templates', 'examples', 'guides'] as const).map((key) => (
            <a key={key} href={ROUTES[key][lang]} className="btn">{key === 'home' ? s.home : PAGE_COPY[lang][key].name}</a>
          ))}
        </nav>
      </main>
    );
  }

  const { resume, settings } = doc;
  const labels = LABELS[lang];
  const order = sectionOrder(resume, settings);
  const sectionName = (key: Panel): string =>
    key === 'contact' || key === 'clause' || key === 'letter' || key === 'match' || key === 'design' ? s[key]
    : key.startsWith('custom:') ? resume.custom.find((c) => `custom:${c.id}` === key)?.title || s.ownSection
    : labels[key as keyof typeof labels];
  const current: Panel = panel.startsWith('custom:') && !order.includes(panel as SectionKey) ? 'contact' : panel;

  function openPanel(next: Panel) {
    setPanel(next);
    setPane('edit');
    if (next === 'letter') setView('letter');
    else if (view === 'letter') setView('sheet');
  }

  function jump(field: string) {
    const part = field.split('-')[1];
    let target: Panel = 'contact';
    if (field === 'f-template' || field === 'f-photo') target = 'design';
    else if (field === 'f-summary') target = 'summary';
    else if (field === 'f-clause') target = 'clause';
    else if (field.startsWith('f-section-')) target = field.slice(10) as SectionKey;
    else if (part !== 'contact') {
      const owner = (['experience', 'education', 'projects', 'skills', 'languages'] as const).find((k) => resume[k].some((e) => e.id === part));
      target = owner ?? `custom:${part}`;
    }
    openPanel(target);
    setTimeout(() => {
      const element = document.getElementById(field) ?? document.getElementById('panel-title');
      element?.focus();
      element?.scrollIntoView({ block: 'center' });
    }, 60);
  }

  const addSection = () => {
    const id = newId();
    change((d) => ({ ...d, resume: { ...d.resume, custom: [...d.resume.custom, { id, title: s.ownSection, body: '' }] } }), false);
    openPanel(`custom:${id}`);
  };
  const toggleHidden = (key: SectionKey) =>
    change((d) => ({ ...d, settings: { ...d.settings, hidden: d.settings.hidden.includes(key) ? d.settings.hidden.filter((k) => k !== key) : [...d.settings.hidden, key] } }), false);
  const reorder = (from: number, to: number) => change((d) => ({ ...d, settings: { ...d.settings, order: move(order, from, to) } }), false);

  const newVersion = (name: string, data: Resume, message_?: string) => {
    commit((l) => addDoc(l, makeDoc(name, data)));
    setSample(false);
    setDialog(null);
    if (message_) announce(message_);
  };

  async function onJson(file: File) {
    try {
      const raw = JSON.parse(await file.text()) as Record<string, unknown>;
      if (isJsonResume(raw)) return newVersion(file.name.replace(/\.json$/i, ''), fromJsonResume(raw), s.imported);
      const result = await importJson(file);
      if (!result.ok) return announce(s.importFailed);
      const extra = raw as Partial<Pick<CvDoc, 'letter' | 'advert'>>;
      const base_ = makeDoc(file.name.replace(/\.json$/i, ''), result.resume, normaliseSettings(result.settings ?? {}));
      commit((l) => addDoc(l, { ...base_, letter: { ...base_.letter, ...(extra.letter ?? {}) }, advert: typeof extra.advert === 'string' ? extra.advert : '' }));
      setDialog(null);
      announce(s.imported);
    } catch {
      announce(s.importFailed);
    }
  }

  async function onPdf(file: File) {
    setBusy(true);
    setDialog(null);
    announce(s.reading);
    try {
      const data = await readPdf(file);
      if (!data.text) throw new Error('empty');
      setPdf({ data, parsed: parseCvText(data.text) });
      setMessage('');
    } catch {
      announce(s.pdfFailed);
    }
    setBusy(false);
  }

  const base = fileName(resume.contact.fullName) + (view === 'letter' ? '-letter' : '');
  const letterLines = () =>
    [resume.contact.fullName, resume.contact.email, resume.contact.phone, doc.letter.company, doc.letter.subject, doc.letter.greeting, ...doc.letter.body.split('\n'), doc.letter.closing, resume.contact.fullName]
      .filter(Boolean)
      .map((text) => ({ text, kind: 'line' as const }));

  async function exportAs(kind: 'pdf' | 'docx' | 'txt' | 'jsonResume' | 'backup' | 'tab') {
    const current_ = doc!;
    setDialog(null);
    try {
      if (kind === 'pdf') {
        announce(s.pdfHint);
        setTimeout(() => window.print(), 100);
      } else if (kind === 'docx') {
        const { buildDocx } = await import('@/lib/docx');
        const lines = view === 'letter' ? letterLines() : robotView(resume, settings, lang);
        download(buildDocx(lines) as BlobPart, `${base}.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      } else if (kind === 'txt') {
        download(view === 'letter' ? letterLines().map((l) => l.text).join('\n') : plainText(resume, settings, lang), `${base}.txt`, 'text/plain;charset=utf-8');
      } else if (kind === 'jsonResume') {
        download(JSON.stringify(toJsonResume(resume), null, 2), `${base}.resume.json`, 'application/json');
      } else if (kind === 'backup') {
        download(JSON.stringify({ version: 2, resume: current_.resume, settings: current_.settings, letter: current_.letter, advert: current_.advert }, null, 2), `${base}.json`, 'application/json');
      } else {
        const node = printNode();
        if (!node || !openPreviewWindow(node, base, { title: s.preview, print: s.pvPrint, downloadHtml: s.pvDownload, close: s.close, hint: s.pvHint })) announce(s.blocked);
      }
    } catch {
      announce(s.exportFailed);
    }
  }

  const squeeze = () => {
    const steps = [settings.density !== 'compact' && { density: 'compact' as const }, settings.fontScale > 0.93 && { fontScale: 0.92 }, settings.fontScale > 0.86 && { fontScale: 0.85 }].filter(Boolean);
    if (steps[0]) change((d) => ({ ...d, settings: { ...d.settings, ...steps[0] } }), false);
  };
  const canSqueeze = settings.density !== 'compact' || settings.fontScale > 0.86;

  const rail = (key: Panel, extra?: React.ReactNode) => (
    <button type="button" onClick={() => openPanel(key)} aria-current={current === key ? 'page' : undefined}
      className="min-h-11 min-w-0 flex-1 rounded-sm px-2 py-1 text-left text-sm font-semibold leading-tight text-ink-2 hover:bg-surface-2 aria-[current=page]:bg-ink aria-[current=page]:text-surface">
      {sectionName(key)}{extra}
    </button>
  );

  const paperContent = view === 'letter'
    ? <Letter resume={resume} settings={settings} letter={doc.letter} lang={lang} />
    : <Sheet resume={resume} settings={settings} lang={lang} />;

  const tabButton = (id: View, text: string) => (
    <button type="button" aria-pressed={view === id} className={`btn btn-sm ${view === id ? 'btn-on' : ''}`} onClick={() => setView(id)}>{text}</button>
  );

  return (
    <div className="builder-app flex h-dvh flex-col overflow-hidden bg-surface">
      <header className="no-print flex items-center gap-2 border-b border-line bg-paper px-2 py-1.5 sm:px-3">
        <a href={ROUTES.home[lang]} aria-label={`CVForge: ${s.home}`} className="grid size-11 shrink-0 place-items-center"><LogoMark /></a>
        <h1 className="sr-only">{s.h1}</h1>
        <label className="min-w-0 flex-1 lg:max-w-64">
          <span className="sr-only">{s.version}</span>
          <select className="field !py-1.5 !text-sm font-semibold" value={library.activeId} onChange={(e) => { const id = e.target.value; setSample(false); setHistory((h) => h && { ...h, present: { ...h.present, activeId: id }, stamp: 0 }); }}>
            {library.docs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <IconButton icon="more" label={s.manage} onClick={() => setDialog('manage')} />
        <span role="status" className={`hidden text-xs md:inline ${saved === 'failed' ? 'text-proof' : 'text-ink-3'}`}>{saved === 'failed' ? s.notSaved : saved === 'saving' ? s.saving : s.saved}</span>
        <span className="hidden flex-1 lg:block" />
        <IconButton icon="undo" label={s.undo} disabled={!history.past.length} onClick={() => setHistory((h) => h && undo(h))} />
        <IconButton icon="redo" label={s.redo} disabled={!history.future.length} onClick={() => setHistory((h) => h && redo(h))} />
        <a href={ROUTES.builder[otherLang(lang)]} hrefLang={otherLang(lang)} className="btn btn-sm hidden md:inline-flex">{s.other}</a>
        <ThemeToggle toDark={s.toDark} toLight={s.toLight} className="max-sm:hidden" />
        <button type="button" className="btn btn-hot btn-sm hidden lg:inline-flex" onClick={() => setDialog('export')}><Icon name="out" className="size-4" />{s.export}</button>
      </header>

      {saved === 'failed' && <p className="bg-saffron-soft px-3 py-1 text-xs text-ink md:hidden">{s.notSaved}</p>}
      {isSample && (
        <aside className="no-print flex flex-wrap items-center justify-center gap-x-3 bg-saffron-soft px-3 text-sm text-ink">
          {s.sampleNotice}
          <button type="button" className="min-h-9 font-semibold underline underline-offset-4 pointer-coarse:min-h-11" onClick={() => { change((d) => ({ ...d, name: s.emptyName, resume: emptyResume() }), false); openPanel('contact'); }}>{s.startEmpty}</button>
        </aside>
      )}

      <main id="main-content" className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label={s.sections} className={`no-print shrink-0 border-line max-lg:flex max-lg:gap-1 max-lg:overflow-x-auto max-lg:border-b max-lg:px-2 max-lg:py-1 lg:w-60 lg:overflow-y-auto lg:border-r lg:p-2 lg:pb-40 ${pane === 'preview' ? 'max-lg:hidden' : ''}`}>
          <div className="flex shrink-0 max-lg:[&>button]:whitespace-nowrap lg:mb-0.5">
            <span className="hidden w-9 lg:block" />{rail('contact')}
          </div>
          <Sortable
            className="flex shrink-0 gap-1 lg:block lg:space-y-0.5"
            items={order}
            keyOf={(k) => k}
            label={(k) => fill(s.drag, { name: sectionName(k) })}
            onMove={reorder}
            render={(key, _i, handle) => (
              <div className={`flex items-center ${settings.hidden.includes(key) ? '[&>button:nth-child(2)]:line-through [&>button:nth-child(2)]:opacity-60' : ''}`}>
                <span className="hidden lg:block">{handle}</span>
                {rail(key)}
                <IconButton icon={settings.hidden.includes(key) ? 'eyeOff' : 'eye'} label={fill(settings.hidden.includes(key) ? s.show : s.hide, { name: sectionName(key) })}
                  className="!border-transparent !bg-transparent max-lg:hidden" onClick={() => toggleHidden(key)} />
              </div>
            )}
          />
          <div className="flex shrink-0 gap-1 lg:mt-1 lg:block lg:space-y-0.5">
            <button type="button" className="btn btn-sm whitespace-nowrap lg:w-full" onClick={addSection}><Icon name="plus" className="size-4" />{s.addSection}</button>
            {(['clause', 'letter', 'match', 'design'] as const).map((key) => (
              <div key={key} className="flex lg:pl-9 max-lg:[&>button]:whitespace-nowrap">{rail(key)}</div>
            ))}
          </div>
        </nav>

        <section aria-labelledby="panel-title" className={`no-print min-h-0 overflow-y-auto border-line p-3 pb-32 sm:p-4 sm:pb-32 lg:w-[27rem] lg:shrink-0 lg:border-r lg:pb-10 xl:w-[31rem] ${pane === 'preview' ? 'max-lg:hidden' : 'max-lg:flex-1'}`}>
          <div className="mx-auto max-w-xl">
            <div className="mb-3 flex items-center gap-2">
              <h2 id="panel-title" tabIndex={-1} className="h-display min-w-0 flex-1 text-3xl">{sectionName(current)}</h2>
              {order.includes(current as SectionKey) && (
                <span className="flex gap-1 lg:hidden">
                  <IconButton icon="up" label={s.moveUp} disabled={order.indexOf(current as SectionKey) === 0} onClick={() => reorder(order.indexOf(current as SectionKey), order.indexOf(current as SectionKey) - 1)} />
                  <IconButton icon="down" label={s.moveDown} disabled={order.indexOf(current as SectionKey) === order.length - 1} onClick={() => reorder(order.indexOf(current as SectionKey), order.indexOf(current as SectionKey) + 1)} />
                  <IconButton icon={settings.hidden.includes(current as SectionKey) ? 'eyeOff' : 'eye'} label={fill(settings.hidden.includes(current as SectionKey) ? s.show : s.hide, { name: sectionName(current) })} onClick={() => toggleHidden(current as SectionKey)} />
                </span>
              )}
            </div>
            {settings.hidden.includes(current as SectionKey) && <p className="mb-3 bg-saffron-soft px-3 py-2 text-sm">{s.hiddenNote}</p>}
            {current === 'letter' ? <LetterEditor doc={doc} change={change} lang={lang} s={s} />
              : current === 'design' ? <DesignPanel doc={doc} change={change} lang={lang} s={s} onError={announce} />
              : current === 'match' ? <MatchPanel doc={doc} change={change} lang={lang} s={s} />
              : <SectionEditor key={doc.id + current} section={current} doc={doc} change={change} lang={lang} s={s} />}
          </div>
        </section>

        <section aria-label={s.preview} className={`min-h-0 min-w-0 flex-1 flex-col ${pane === 'edit' ? 'hidden lg:flex' : 'flex'}`}>
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-line px-2 py-1.5">
            {tabButton('sheet', s.sheet)}
            {tabButton('robot', s.robot)}
            {tabButton('letter', s.letter)}
            {view !== 'robot' && (
              <span className="ml-auto flex items-center gap-1.5 text-xs tabular-nums text-ink-3">
                <span className={pages > settings.pages ? 'font-semibold text-proof' : ''}>{fill(s.pageCount, { n: pages, max: settings.pages })}</span>
                <span className="hidden items-center gap-1.5 sm:flex">
                  <button type="button" className="btn btn-sm btn-icon" onClick={() => setZoom(Math.max(0.3, scale - 0.15))}>−<span className="sr-only">{s.zoomOut}</span></button>
                  <button type="button" className="btn btn-sm btn-icon" onClick={() => setZoom(Math.min(2, scale + 0.15))}>+<span className="sr-only">{s.zoomIn}</span></button>
                  <button type="button" className="btn btn-sm" onClick={() => setZoom(null)}>{s.fit}</button>
                </span>
              </span>
            )}
          </div>
          {view !== 'robot' && pages > settings.pages && (
            <p role="status" className="no-print flex flex-wrap items-center gap-2 bg-saffron-soft px-3 py-1.5 text-sm text-ink">
              {fill(s.overflow, { max: settings.pages === 1 ? s.onePage : s.twoPages })}
              {canSqueeze ? <button type="button" className="btn btn-sm" onClick={squeeze}>{s.squeeze}</button> : <span>{s.stillOver}</span>}
            </p>
          )}
          <div className="min-h-0 flex-1 overflow-auto p-3 pb-32 sm:p-6 sm:pb-32 lg:pb-10" tabIndex={0} role="group" aria-label={view === 'robot' ? s.robot : s.preview}>
            {view === 'robot'
              ? <RobotPanel doc={doc} lang={lang} s={s} onJump={jump} onCopy={(text) => navigator.clipboard?.writeText(text).then(() => announce(s.copied))} />
              : <Paper zoom={zoom} onPages={setPages} onScale={setScale}>{paperContent}</Paper>}
          </div>
        </section>
      </main>

      <nav aria-label={s.preview} className="thumb-bar no-print grid shrink-0 grid-cols-5 border-t border-line bg-paper lg:hidden">
        {([
          ['pen', s.edit, pane === 'edit' && current !== 'design', () => openPanel(current === 'design' ? 'contact' : current)],
          ['sheet', s.sheet, pane === 'preview' && view !== 'robot', () => { setPane('preview'); if (view === 'robot') setView('sheet'); }],
          ['robot', s.robot, pane === 'preview' && view === 'robot', () => { setPane('preview'); setView('robot'); }],
          ['design', s.design, pane === 'edit' && current === 'design', () => openPanel('design')],
          ['out', s.export, dialog === 'export', () => setDialog('export')],
        ] as const).map(([icon, text, on, act]) => (
          <button key={icon} type="button" aria-pressed={on} onClick={act} className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-semibold leading-tight text-ink-3 aria-pressed:bg-ink aria-pressed:text-surface">
            <Icon name={icon} />
            {text}
          </button>
        ))}
      </nav>

      <div role="status" className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-3 lg:bottom-4">
        {message && <p className="rounded-sm bg-ink px-4 py-2 text-sm text-surface shadow-xl">{message}</p>}
      </div>

      <div ref={printSource} aria-hidden="true" inert className="no-print" style={{ position: 'fixed', left: -10000, top: 0, width: '210mm' }}>
        <Paper zoom={1}>{paperContent}</Paper>
      </div>

      <input ref={jsonInput} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void onJson(f); }} />
      <input ref={pdfInput} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void onPdf(f); }} />

      {dialog === 'export' && (
        <Dialog title={s.export} closeLabel={s.close} onClose={() => setDialog(null)}>
          <div className="grid gap-2 sm:grid-cols-2">
            {(['pdf', 'docx', 'txt', 'jsonResume', 'backup', 'tab'] as const).map((kind) => (
              <button key={kind} type="button" className={`btn ${kind === 'pdf' ? 'btn-hot' : ''}`} onClick={() => void exportAs(kind)}>{s[kind]}</button>
            ))}
          </div>
          <h3 className="h-display mt-5 mb-2 text-2xl">{s.importTitle}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn" disabled={busy} onClick={() => pdfInput.current?.click()}>{s.importPdf}</button>
            <button type="button" className="btn" onClick={() => jsonInput.current?.click()}>{s.importJson}</button>
          </div>
        </Dialog>
      )}
      {dialog === 'manage' && <ManageDialog library={library} doc={doc} s={s} lang={lang} commit={commit} onClose={() => setDialog(null)} onNew={(withSample) => newVersion(withSample ? s.sampleName : s.emptyName, withSample ? sample(lang) : emptyResume())} />}
      {pdf && <ImportReview data={pdf.data} parsed={pdf.parsed} s={s} onClose={() => setPdf(null)} onCreate={(data) => { newVersion(s.importedName, data, s.imported); setPdf(null); openPanel('contact'); }} />}
    </div>
  );
}

function ManageDialog({ library, doc, s, lang, commit, onClose, onNew }: {
  lang: Locale;
  library: Library;
  doc: CvDoc;
  s: ReturnType<typeof builderStrings>;
  commit: (next: (l: Library) => Library, merge?: boolean) => void;
  onClose: () => void;
  onNew: (withSample: boolean) => void;
}) {
  const [name, setName] = useState(doc.name);
  const [asking, setAsking] = useState(false);
  return (
    <Dialog title={s.manage} closeLabel={s.close} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); commit((l) => renameDoc(l, doc.id, name)); onClose(); }} className="flex items-end gap-2">
        <div className="min-w-0 flex-1"><Field id="cv-name" label={s.name} value={name} onChange={setName} /></div>
        <button type="submit" className="btn">{s.rename}</button>
      </form>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn" onClick={() => { commit((l) => duplicateDoc(l, doc.id, s.copySuffix)); onClose(); }}>{s.duplicate}</button>
        <button type="button" className="btn" disabled={library.docs.length < 2} onClick={() => setAsking(true)}>{s.del}</button>
        <button type="button" className="btn" onClick={() => onNew(false)}>{s.newCv}</button>
        <button type="button" className="btn" onClick={() => onNew(true)}>{s.newSample}</button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <a href={ROUTES.builder[otherLang(lang)]} hrefLang={otherLang(lang)} lang={otherLang(lang)} className="btn btn-sm">{s.other}</a>
        <ThemeToggle toDark={s.toDark} toLight={s.toLight} />
      </div>
      {asking && (
        <div role="alert" className="mt-3 border-l-4 border-proof bg-saffron-soft p-3">
          <p className="mb-2 text-sm text-ink">{fill(s.confirmDelete, { name: doc.name })}</p>
          <button type="button" className="btn btn-sm !border-proof !text-proof" onClick={() => { commit((l) => deleteDoc(l, doc.id)); onClose(); }}>{s.del}</button>{' '}
          <button type="button" className="btn btn-sm" onClick={() => setAsking(false)}>{s.cancel}</button>
        </div>
      )}
    </Dialog>
  );
}
