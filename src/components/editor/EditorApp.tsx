'use client';
/*
 * The full-screen editor: outline or form on the left, the sheet in the middle, design or properties on the right; bars and sheets on a phone.
 * Words changed on the home page make a new CV; a mere choice of template there dresses the one that is open.
 * On a first visit the sample behind the start dialog is a placeholder, so whatever is chosen first takes its place.
 * startChoice: What was chosen on the sheet of the home page; read once.
 * now: Leaving within the delay must not lose the last words; another tab's changes must not be lost either.
 * The printed copy is a separate, clean sheet; it is drawn only while printing.
 * full: Hides the bars and side panels; the browser's own full screen is added where it exists (an iPhone has none for pages).
 * Two fingers on the sheet change its scale around the place they hold.
 * near: On a phone the whole sheet is too small to type on, so the tapped text is brought closer.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CvDoc, Locale, Resume, Settings, TemplateId } from '@/lib/model';
import { newId, normaliseResume, TEMPLATE_IDS } from '@/lib/model';
import type { Path, Target } from '@/lib/ops';
import { push, redo, startHistory, undo, type History } from '@/lib/history';
import { addDoc, addVersion, deleteDoc, docName, duplicateDoc, loadLibrary, makeDoc, parseDoc, restoreVersion, saveLibrary, updateDoc, type Library } from '@/lib/library';
import { runCheck, type CheckResult } from '@/lib/check';
import { download, fileName, photoBytes, sheetPng } from '@/lib/files';
import { ImportError, importFile } from '@/lib/importFile';
import { fitPage } from './fit';
import { toJsonResume } from '@/lib/jsonresume';
import { letterLines, letterText, plainText, textLines } from '@/lib/text';
import { templateInfo, templateSettings } from '@/lib/templates';
import { otherLang, ROUTES } from '@/lib/routes';
import { SAMPLE, sampleResume } from '@/content/sample';
import { Letter } from '../cv/Letter';
import { pageSize, Paper } from '../cv/Paper';
import { Sheet } from '../cv/Sheet';
import { LogoMark } from '../Logo';
import { Icon, type IconName } from '../ui/icons';
import { Button, Dialog, Field, IconButton, Menu, useToast, type Item } from '../ui/kit';
import { Canvas, type Mark } from './Canvas';
import { CheckView } from './CheckView';
import { Compare } from './Compare';
import { FormPanel, Outline } from './Content';
import { EditorContext, useEditor, type EditorApi } from './context';
import { DesignPanel, PropertiesPanel } from './Design';
import { LetterForm, LetterText } from './LetterForm';
import { PhotoDialog } from './PhotoDialog';
import './editor.css';

type Mode = 'edit' | 'check' | 'letter';
type Pane = 'content' | 'design' | 'check' | null;
type DialogName = 'start' | 'export' | 'versions' | 'compare' | 'rename' | null;

function startChoice(): { accent: string; resume?: Resume } | null {
  try {
    const x = JSON.parse(sessionStorage.getItem('cvforge:start') ?? 'null') as { accent?: unknown; resume?: unknown } | null;
    sessionStorage.removeItem('cvforge:start');
    return x && /^#[0-9a-f]{6}$/i.test(String(x.accent)) ? { accent: String(x.accent), ...(x.resume ? { resume: normaliseResume(x.resume) } : {}) } : null;
  } catch { return null; }
}
const narrow = () => matchMedia('(max-width: 999px)').matches;
let focusOn: { path: Path; start: boolean } | null = null;
const askFocus = (path: Path, start = false) => { focusOn = { path, start }; };

export function EditorApp({ lang: uiLang }: { lang: Locale }) {
  const [state, setState] = useState<History<Library> | null>(null);
  const [mode, setMode] = useState<Mode>('edit');
  const [selected, select] = useState<Target | null>(null);
  const [form, setForm] = useState<string | null>(null);
  const [pane, setPane] = useState<Pane>(null);
  const [dialog, setDialog] = useState<DialogName>(null);
  const [photo, setPhoto] = useState<{ file?: File } | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const [pages, setPages] = useState(1);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [printing, setPrinting] = useState(false);
  const [rev, setRev] = useState(0);
  const [saved, setSaved] = useState(true);
  const [look, setLook] = useState<TemplateId>('passport');
  const [placeholder, setPlaceholder] = useState(false);
  const [atStart, setAtStart] = useState<{ result: CheckResult } | null>(null);
  const [full, setFull] = useState(false);
  const [tall, setTall] = useState(false);
  const [busy, setBusy] = useState('');
  const desk = useRef<HTMLDivElement>(null);
  const scaleNow = useRef(1);
  const [scan, setScan] = useState<number | null>(null);
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const showToast = toast.show;
  const t = useCallback((en: string, pl: string) => (uiLang === 'pl' ? pl : en), [uiLang]);
  const scanNote = t('Read from a picture, look included. Check every name, date and accent', 'Odczytano z obrazu razem z wyglądem. Sprawdź nazwiska, daty i polskie litery');
  const readNote = t('Read, look included. Check dates and headings; layouts differ', 'Wczytano razem z wyglądem. Sprawdź daty i nagłówki, bo układy bywają różne');

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const wanted = query.get('template') as TemplateId | null;
    const template = wanted && (TEMPLATE_IDS as readonly string[]).includes(wanted) ? wanted : null;
    const picked = template ? startChoice() : null;
    const sample = () => makeDoc(docName(uiLang), uiLang, picked?.resume ?? sampleResume(uiLang), { ...templateSettings(template ?? 'passport'), ...(picked ? { accent: picked.accent } : {}) });
    const { library: first, fresh } = loadLibrary(uiLang, sample);
    let library = first;
    const example = query.get('example');
    const ready = (lib: Library) => {
      setState(startHistory(lib));
      if (location.hash === '#check') setMode('check');
      if (location.hash === '#letter') setMode('letter');
      if (location.hash === '#photo') setPhoto({});
      if (fresh && !example && !template && !location.hash) { setPlaceholder(true); setDialog('start'); }
      if (location.hash === '#imported') showToast({ text: readNote });
      if (location.hash === '#scanned') showToast({ text: scanNote });
      if (location.search || location.hash === '#imported') history.replaceState(null, '', location.pathname + (location.hash === '#imported' ? '' : location.hash));
    };
    if (example) {
      void import('@/content/examples').then(({ EXAMPLES, exampleResume }) => {
        const found = EXAMPLES.find((x) => x.id === example);
        if (found) library = addDoc(library, makeDoc(found[uiLang].job, uiLang, exampleResume(found, uiLang), templateSettings(template ?? found.template)));
        ready(library);
      });
      return;
    }
    if (template && !fresh && picked?.resume) library = addDoc(library, sample());
    else if (template && !fresh) library = updateDoc(library, library.activeId, (d) => ({ ...d, settings: { ...templateSettings(template, d.settings), ...(picked ? { accent: picked.accent } : {}) } }));
    ready(library);
  }, [uiLang, showToast, readNote, scanNote]);

  const library = state?.present;
  const doc = library?.docs.find((d) => d.id === library.activeId);
  useEffect(() => {
    if (!library) return;
    const id = setTimeout(() => setSaved(saveLibrary(library)), 350);
    return () => clearTimeout(id);
  }, [library]);
  useEffect(() => {
    const now = () => { if (state) saveLibrary(state.present); };
    addEventListener('pagehide', now);
    return () => removeEventListener('pagehide', now);
  }, [state]);

  const change = useCallback((fn: (l: Library) => Library, merge = false) => setState((h) => h && push(h, fn(h.present), Date.now(), merge)), []);
  const edit = useCallback((fn: (d: CvDoc) => CvDoc, merge = true) => change((l) => updateDoc(l, l.activeId, fn), merge), [change]);
  const unfitted = doc?.settings.template === 'own' && doc.settings.own?.fit ? doc.settings : null;
  useEffect(() => {
    if (!unfitted) return;
    let alive = true;
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      const root = document.getElementById('live-sheet');
      if (!alive || !root) return;
      const { change: fitted } = fitPage(root, unfitted);
      edit((d) => ({ ...d, settings: { ...d.settings, ...fitted } }));
    }));
    return () => { alive = false; };
  }, [unfitted, edit]);
  const doUndo = useCallback(() => { setState((h) => h && undo(h)); setRev((n) => n + 1); }, []);
  const doRedo = useCallback(() => { setState((h) => h && redo(h)); setRev((n) => n + 1); }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' || k === 'y') { e.preventDefault(); if (k === 'y' || e.shiftKey) doRedo(); else doUndo(); }
      if (k === 'p') { e.preventDefault(); setPrinting(true); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [doUndo, doRedo]);

  useEffect(() => {
    const want = focusOn;
    if (!want) return;
    const el = document.querySelector<HTMLElement>(`#live-sheet [data-path="${CSS.escape(want.path)}"]`);
    if (!el) return;
    focusOn = null;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(want.start);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
  });

  useEffect(() => {
    if (!printing || !doc) return;
    const size = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `@page{size:${doc.settings.format === 'letter' ? 'letter' : 'A4'} portrait;margin:0}` }));
    const title = document.title;
    document.title = fileName(doc.resume.contact.fullName) + (mode === 'letter' ? (doc.lang === 'pl' ? '-list' : '-letter') : '');
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); size.remove(); document.title = title; setPrinting(false); };
    let alive = true;
    void document.fonts.ready.then(() => setTimeout(() => { if (!alive) return; addEventListener('afterprint', done, { once: true }); window.print(); }, 250));
    return () => { alive = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [printing]);

  useEffect(() => { scaleNow.current = scale; }, [scale]);
  const opened = Boolean(doc);
  useEffect(() => {
    const el = desk.current;
    if (!el) return;
    let from: { gap: number; scale: number } | null = null;
    const gap = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    const start = (e: TouchEvent) => { from = e.touches.length === 2 ? { gap: gap(e), scale: scaleNow.current } : null; };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length !== 2) return;
      e.preventDefault();
      const box = el.getBoundingClientRect();
      const x = (e.touches[0].clientX + e.touches[1].clientX) / 2 - box.left, y = (e.touches[0].clientY + e.touches[1].clientY) / 2 - box.top;
      const next = Math.min(3, Math.max(0.25, from.scale * (gap(e) / from.gap)));
      const k = next / scaleNow.current;
      setZoom(next);
      requestAnimationFrame(() => { el.scrollLeft = (el.scrollLeft + x) * k - x; el.scrollTop = (el.scrollTop + y) * k - y; });
    };
    const end = (e: TouchEvent) => { if (e.touches.length < 2) from = null; };
    el.addEventListener('touchstart', start, { passive: true }); el.addEventListener('touchmove', move, { passive: false }); el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
    return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', move); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
  }, [opened]);
  const goFull = useCallback((on: boolean) => {
    setFull(on);
    setZoom(null);
    if (on) { setPane(null); void document.documentElement.requestFullscreen?.().catch(() => {}); } else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, []);
  useEffect(() => {
    if (!full) return;
    const left = () => { if (!document.fullscreenElement) goFull(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.fullscreenElement && !document.querySelector('dialog[open],.pop')) goFull(false); };
    document.addEventListener('fullscreenchange', left);
    addEventListener('keydown', key);
    return () => { document.removeEventListener('fullscreenchange', left); removeEventListener('keydown', key); };
  }, [full, goFull]);

  const setResume = useCallback((fn: (r: Resume) => Resume, merge = true) => edit((d) => { const resume = fn(d.resume); return resume === d.resume ? d : { ...d, resume }; }, merge), [edit]);
  const set = useCallback((settings: Partial<Settings>) => edit((d) => ({ ...d, settings: { ...d.settings, ...settings } })), [edit]);
  const api = useMemo<EditorApi | null>(() => doc ? {
    doc, lang: doc.lang, uiLang, t, edit, setResume, set, selected, select, undo: doUndo, rev, toast: showToast,
    openForm: (id) => { setForm(id); if (id) setPane('content'); },
    focus: askFocus,
    openPhoto: (file) => setPhoto({ file }),
  } : null, [doc, uiLang, t, edit, setResume, set, selected, doUndo, rev, showToast]);

  if (!library || !doc || !api) return <div className="ed-loading" role="status"><LogoMark /><span>{t('Opening the editor', 'Otwieram kreator')}</span></div>;

  const openCheck = () => { setAtStart({ result: runCheck({ resume: doc.resume, settings: doc.settings, lang: doc.lang, pages, ignored: doc.ignored }) }); setMode('check'); select(null); setPane('check'); };
  const goto = (m: Mode) => { if (m === mode) return; if (m === 'check') return openCheck(); setMode(m); setMarks([]); setPane(m === 'letter' ? 'content' : null); };
  const unused = placeholder && !state.past.length && library.docs.length === 1;
  const others = (l: Library): Library => (unused ? { activeId: '', docs: [] } : l);
  const add = (next: CvDoc) => { change((l) => addDoc(others(l), next)); setForm(null); select(null); };
  const take = async (file?: File | null) => {
    if (!file) return;
    setBusy('import');
    try {
      const got = await importFile(file, setScan);
      if (got.docs) change((l) => got.docs!.reduce((x, d) => addDoc(x, { ...parseDoc(d, uiLang), id: newId() }), others(l)));
      else add(addVersion(makeDoc(got.resume.contact.fullName || file.name.replace(/\.\w+$/, ''), uiLang, got.resume, got.settings ?? templateSettings('classic')), t('As imported', 'Prosto z pliku')));
      setDialog(null);
      toast.show({ text: got.scanned ? scanNote : got.from === 'pdf' || got.from === 'docx' ? readNote : t('Imported', 'Wczytano') });
    } catch (e) {
      const why = e instanceof ImportError ? e.reason : 'broken';
      toast.show({ text: { type: t('Choose a PDF, DOCX, JSON or LinkedIn ZIP file', 'Wybierz plik PDF, DOCX, JSON lub ZIP z LinkedIn'), empty: t('This file is a picture and no text could be read from it', 'Ten plik to obraz i nie udało się odczytać z niego tekstu'), broken: t('This file could not be read', 'Nie udało się odczytać pliku') }[why] });
    } finally { setBusy(''); setScan(null); }
  };
  const fit = () => {
    const root = document.getElementById('live-sheet');
    if (!root) return;
    const { pages: n, before, change: fitted } = fitPage(root, doc.settings);
    if (before === 1) return toast.show({ text: t('It already fits on one page', 'Już mieści się na jednej stronie') });
    set(fitted);
    toast.show(n > 1 ? { text: t('Still too long at 8.6 pt. Shorten the oldest jobs', 'Nadal za długie przy 8,6 pt. Skróć najstarsze stanowiska') } : { text: t('Fits on one page', 'Mieści się na jednej stronie'), action: t('Undo', 'Cofnij'), run: doUndo });
  };
  const inLetter = mode === 'letter';
  const name = fileName(doc.resume.contact.fullName) + (inLetter ? (doc.lang === 'pl' ? '-list' : '-letter') : '');
  const save = async (kind: 'docx' | 'txt' | 'png' | 'json' | 'resume' | 'all') => {
    setBusy(kind);
    try {
      if (kind === 'docx') { const { buildDocx } = await import('@/lib/docx'); const { photo } = doc.resume; const bytes = !inLetter && photo.src && !photo.hidden ? await photoBytes(photo.src) : undefined; download(buildDocx(inLetter ? letterLines(doc.letter, doc.resume) : textLines(doc.resume, doc.settings, doc.lang), { settings: doc.settings, photo }, bytes) as BlobPart, `${name}.docx`, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'); }
      if (kind === 'txt') download(inLetter ? letterText(doc.letter, doc.resume) : plainText(doc.resume, doc.settings, doc.lang), `${name}.txt`, 'text/plain;charset=utf-8');
      if (kind === 'json') download(JSON.stringify({ app: 'CVForge', resume: doc.resume, settings: doc.settings }, null, 2), `${name}.json`, 'application/json');
      if (kind === 'resume') download(JSON.stringify(toJsonResume(doc.resume), null, 2), `${name}-resume.json`, 'application/json');
      if (kind === 'all') download(JSON.stringify({ app: 'CVForge', docs: library.docs }), 'cvforge-kopia.json', 'application/json');
      if (kind === 'png') { const el = document.querySelector<HTMLElement>('#png-root .sheet')!; const size = pageSize(doc.settings.format); download(await sheetPng(el, Math.round(size.width), Math.round(size.height * pages)), `${name}.png`, 'image/png'); }
    } catch { toast.show({ text: t('The file could not be made in this browser', 'Ta przeglądarka nie utworzyła pliku') }); } finally { setBusy(''); }
  };
  const near = (el: HTMLElement) => {
    if (!narrow() || scale >= 0.8) return;
    setZoom(0.95);
    setTimeout(() => el.scrollIntoView({ block: 'center', inline: 'start' }), 60);
  };
  const theme = () => { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = next; try { localStorage.setItem('cvforge:theme', next); } catch { /* private mode */ } };
  const other = otherLang(uiLang);
  const click = (q: string) => document.querySelector<HTMLElement>(q)?.click();
  const main: Item[] = [
    { label: t('New CV', 'Nowe CV'), icon: 'plus', onPick: () => setDialog('start') }, { label: t('Import a file', 'Wczytaj plik'), icon: 'upload', hint: 'PDF, DOCX, JSON, LinkedIn', onPick: () => fileInput.current?.click() },
    { label: t('Versions', 'Wersje'), icon: 'history', onPick: () => setDialog('versions') }, { label: t('Before and after', 'Przed i po'), icon: 'compare', hint: t('Compare with a saved version', 'Porównaj z zapisaną wersją'), onPick: () => setDialog('compare') }, { label: t('Full screen', 'Pełny ekran'), icon: 'expand', onPick: () => goFull(true) }, 'sep',
    { label: t('Light or dark', 'Jasny lub ciemny'), icon: 'sun', onPick: theme }, { label: other === 'pl' ? 'Polski' : 'English', icon: 'globe', href: ROUTES.builder[other] }, { label: t('Accessibility', 'Dostępność'), icon: 'access', onPick: () => setTimeout(() => click('.a11yp-toggle, .a11yp__toggle, [aria-controls="a11yp-panel"]'), 0) }, { label: t('Install the app', 'Zainstaluj aplikację'), icon: 'download', onPick: () => click('#ed-install') }, 'sep',
    { group: t('Support CVForge', 'Wesprzyj CVForge') }, { label: 'GitHub Sponsors', icon: 'heart', href: 'https://github.com/sponsors/dawidolko', external: true }, { label: 'buycoffee.to', icon: 'heart', href: 'https://buycoffee.to/dawidolko', external: true }, 'sep', { label: t('To the home page', 'Na stronę główną'), icon: 'back', href: ROUTES.home[uiLang] },
  ];
  const docs: Item[] = [
    { group: t('Your CVs', 'Twoje CV') }, ...library.docs.map((d): Item => ({ label: d.name, hint: new Date(d.updatedAt).toLocaleDateString(uiLang), icon: d.id === doc.id ? 'check' : 'file', onPick: () => { change((l) => ({ ...l, activeId: d.id })); setForm(null); select(null); } })), 'sep',
    { label: t('Duplicate for another job', 'Powiel pod inną ofertę'), icon: 'copy', onPick: () => { change((l) => duplicateDoc(l, doc.id, `${doc.name} 2`)); setDialog('rename'); } }, { label: t('Rename', 'Zmień nazwę'), icon: 'edit', onPick: () => setDialog('rename') },
    { label: t(`Language of the CV: ${doc.lang === 'pl' ? 'Polish' : 'English'}`, `Język CV: ${doc.lang === 'pl' ? 'polski' : 'angielski'}`), hint: t('Headings and rules of the check', 'Nagłówki i reguły sprawdzania'), icon: 'globe', onPick: () => edit((d) => ({ ...d, lang: otherLang(d.lang) }), false) },
    { label: t('Delete this CV', 'Usuń to CV'), icon: 'trash', danger: true, disabled: library.docs.length < 2, onPick: () => { change((l) => deleteDoc(l, doc.id)); toast.show({ text: t('CV deleted', 'Usunięto CV'), action: t('Undo', 'Cofnij'), run: doUndo }); } },
  ];
  const modes: [Mode, string, IconName][] = [['edit', t('CV', 'CV'), 'page'], ['check', t('Check', 'Sprawdź'), 'shield'], ['letter', t('Letter', 'List'), 'mail']];
  const left = mode === 'check' ? <CheckView key={doc.id} pages={pages} setMarks={setMarks} start={atStart} onShow={() => { if (!matchMedia('(min-width: 1000px)').matches) setPane(null); }} /> : mode === 'letter' ? <LetterForm /> : form ? <FormPanel id={form} /> : <Outline />;
  const right = selected && mode === 'edit' && pane !== 'design' ? <PropertiesPanel /> : <DesignPanel onFit={fit} />;
  const plainSheet = mode === 'letter' ? <Letter letter={doc.letter} resume={doc.resume} settings={doc.settings} lang={doc.lang} /> : <Sheet resume={doc.resume} settings={doc.settings} lang={doc.lang} />;
  const toggle = (id: Pane) => setPane(pane === id ? null : id);
  const bar: { id: string; pane?: Pane; label: string; icon: IconName; run: () => void }[] = [
    mode === 'check' ? { id: 'check', pane: 'check', label: t('Findings', 'Uwagi'), icon: 'list', run: () => toggle('check') } : { id: 'content', pane: 'content', label: t('Content', 'Treść'), icon: 'list', run: () => toggle('content') },
    { id: 'design', pane: 'design', label: t('Design', 'Wygląd'), icon: 'design', run: () => { select(null); if (mode === 'check') { setMode('edit'); setMarks([]); } toggle('design'); } },
    ...(mode === 'letter' ? [] : [{ id: 'photo', label: t('Photo', 'Zdjęcie'), icon: 'photo' as const, run: () => setPhoto({}) }]),
    { id: 'file', label: t('Download', 'Pobierz'), icon: 'download', run: () => setDialog('export') },
  ];

  return (
    <EditorContext.Provider value={api}>
      <div className="editor" data-mode={mode} data-pane={pane ?? undefined} data-full={full || undefined} data-tall={tall || undefined}
        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={(e) => { const f = e.dataTransfer.files[0]; if (!f || e.defaultPrevented) return; e.preventDefault(); if (f.type.startsWith('image/')) setPhoto({ file: f }); else void take(f); }}>
        <header className="ed-top">
          <div className="ed-who">
            <a href={ROUTES.home[uiLang]} className="brand"><LogoMark /><span>CVForge</span><span className="sr-only">, {t('home page', 'strona główna')}</span></a>
            <Menu label={t('Main menu', 'Menu główne')} items={main} button={(p) => <button {...p} type="button" className="ed-menu" aria-label={t('Main menu', 'Menu główne')}><Icon name="menu" /><span>Menu</span></button>} />
            <Menu label={t('Your CVs', 'Twoje CV')} items={docs} button={(p) => <button {...p} type="button" className="ed-doc"><span>{doc.name}</span><Icon name="down" /></button>} />
          </div>
          <h1 className="sr-only">{t('CV builder', 'Kreator CV')}</h1>
          <div className="tabs ed-modes" role="tablist" aria-label={t('View', 'Widok')}>{modes.map(([m, label, icon]) => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => goto(m)}><Icon name={icon} />{label}</button>)}</div>
          <div className="ed-tools">
            <IconButton icon="undo" kind="quiet" size={40} label={t('Undo', 'Cofnij')} disabled={!state.past.length} onClick={doUndo} /><IconButton icon="redo" kind="quiet" size={40} label={t('Redo', 'Ponów')} disabled={!state.future.length} onClick={doRedo} />
            <a className="btn quiet s40 ed-wide" href={ROUTES.builder[other]} hrefLang={other} lang={other}><Icon name="globe" />{other === 'pl' ? 'Polski' : 'English'}</a><IconButton icon="compare" kind="quiet" size={40} label={t('Before and after', 'Przed i po')} onClick={() => setDialog('compare')} /><span className="ed-wide"><IconButton icon="sun" kind="quiet" size={40} label={t('Light or dark', 'Jasny lub ciemny')} onClick={theme} /></span>
            <Button className="ed-export" kind="primary" size={40} icon="download" onClick={() => setDialog('export')}>{t('Download', 'Pobierz')}</Button>
          </div>
        </header>
        <aside className="ed-left" aria-label={mode === 'check' ? t('Check', 'Sprawdzenie') : t('Content', 'Treść')}>{left}</aside>
        <main id="main-content" className="ed-stage">
          <div className="ed-scroll" data-scroll="" ref={desk}>
            <div className="ed-desk" onClick={(e) => { if (e.target === e.currentTarget) { select(null); setPane(null); if (narrow()) setZoom(null); } }}>
              {mode === 'letter' ? <Paper settings={doc.settings} zoom={zoom} stamp={doc} onPages={setPages} onScale={setScale} id="live-sheet"><Letter letter={doc.letter} resume={doc.resume} settings={doc.settings} lang={doc.lang} T={LetterText} /></Paper> : <Canvas zoom={zoom} onPages={setPages} onScale={setScale} marks={mode === 'check' ? marks : undefined} readOnly={mode === 'check'} onType={near} />}
            </div>
          </div>
          <div className="ed-zoom">
            <span className={`ed-saved ${saved ? '' : 'bad'}`} role="status">{saved ? <><Icon name="check" />{t('Saved on this device', 'Zapisano na tym urządzeniu')}</> : t('Not saved: storage is full or blocked', 'Nie zapisano: brak miejsca lub blokada')}</span>
            <span className="ed-pages">{t(`Pages: ${pages}`, `Strony: ${pages}`)}</span>
            <IconButton icon="minus" kind="quiet" size={32} label={t('Smaller', 'Pomniejsz')} onClick={() => setZoom(Math.max(0.3, Math.round((scale - 0.1) * 10) / 10))} /><button type="button" className="btn quiet s32" onClick={() => setZoom(null)} aria-label={t('Fit to the window', 'Dopasuj do okna')}>{Math.round(scale * 100)}%</button><IconButton icon="plus" kind="quiet" size={32} end label={t('Larger', 'Powiększ')} onClick={() => setZoom(Math.min(3, Math.round((scale + 0.1) * 10) / 10))} /><IconButton icon={full ? 'shrink' : 'expand'} kind="quiet" size={32} end label={full ? t('Leave full screen', 'Zamknij pełny ekran') : t('Full screen', 'Pełny ekran')} aria-pressed={full} onClick={() => goFull(!full)} />
          </div>
        </main>
        {mode !== 'check' && <aside className="ed-right" aria-label={t('Design', 'Wygląd')}>{right}</aside>}
        {pane && <div className="ed-grab"><button type="button" aria-pressed={tall} onClick={() => setTall(!tall)}><Icon name={tall ? 'down' : 'up'} />{tall ? t('Lower', 'Niżej') : t('Whole height', 'Cała wysokość')}</button><button type="button" onClick={() => setPane(null)}>{t('Done', 'Gotowe')}</button></div>}
        <nav className="ed-bar" aria-label={t('Tools', 'Narzędzia')}>{bar.map((b) => <button key={b.id} type="button" className={b.id === 'file' ? 'main' : ''} aria-pressed={b.pane ? pane === b.pane : undefined} onClick={b.run}><Icon name={b.icon} />{b.label}</button>)}</nav>
      </div>
      <input ref={fileInput} type="file" hidden accept=".pdf,.docx,.json,.zip,.csv" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      <button id="ed-install" type="button" hidden data-pwa-install="" aria-controls="ed-install-hint" /><p id="ed-install-hint" data-pwa-hint="" hidden />
      {photo && <PhotoDialog first={photo.file} onClose={() => setPhoto(null)} />}
      {dialog === 'start' && (
        <Dialog title={t('How do you want to start?', 'Od czego zaczynamy?')} closeLabel={t('Close', 'Zamknij')} onClose={() => setDialog(null)} width={820}>
          <div className="startbox">
            <div className="starts">
              <button type="button" onClick={() => { add(makeDoc(docName(uiLang), uiLang, { ...sampleResume(uiLang), ...SAMPLE.blank(uiLang) }, templateSettings(look, doc.settings))); setDialog(null); setForm('contact'); if (narrow()) setPane('content'); }}><Icon name="page" /><b>{t('Empty sheet', 'Pusta kartka')}</b><span>{t('Write from scratch, section by section', 'Pisz od zera, sekcja po sekcji')}</span></button>
              <button type="button" onClick={() => fileInput.current?.click()} aria-busy={busy === 'import' || undefined}><Icon name="upload" /><b>{t('My present CV', 'Moje obecne CV')}</b><span>{scan !== null ? `${t('Reading the picture', 'Czytam obraz')} ${Math.round(scan * 100)}%` : t('PDF, DOCX, JSON or LinkedIn export', 'PDF, DOCX, JSON lub eksport z LinkedIn')}</span></button>
              <button type="button" onClick={() => { if (unused) set(templateSettings(look)); else add(makeDoc(docName(uiLang), uiLang, sampleResume(uiLang), templateSettings(look))); setDialog(null); }}><Icon name="user" /><b>{t('A filled-in example', 'Wypełniony przykład')}</b><span>{t('Replace a made-up person’s data with yours', 'Zamień dane zmyślonej osoby na swoje')}</span></button>
            </div>
            <div className="looks">
              <p className="lab" id="looks-l">{t('Look to begin with', 'Wygląd na początek')}</p>
              <div className="tpls" role="radiogroup" aria-labelledby="looks-l">{(['passport', 'classic', 'sidebar', 'modern'] as const).map((id) => (
                <button key={id} type="button" role="radio" aria-checked={look === id} className="tpl" onClick={() => setLook(id)}><span className="thumb" aria-hidden="true" inert><Sheet resume={sampleResume(uiLang)} settings={templateSettings(id)} lang={uiLang} /></span><span className="tname">{templateInfo(id).name[uiLang]}</span></button>
              ))}</div>
              <p className="note">{t('You can change it at any time among 25 templates.', 'Zmienisz go w każdej chwili na jeden z 25 szablonów.')}</p>
            </div>
          </div>
        </Dialog>
      )}
      {dialog === 'export' && (
        <Dialog title={t('Download', 'Pobierz')} closeLabel={t('Close', 'Zamknij')} onClose={() => setDialog(null)} width={560}>
          <button type="button" className="exmain" onClick={() => { setDialog(null); setPrinting(true); }}><Icon name="download" /><span><b>PDF</b>{t('Selectable text and working links. In the print window choose “Save as PDF”.', 'Tekst do zaznaczania i działające linki. W oknie druku wybierz „Zapisz jako PDF”.')}</span></button>
          <ul className="exlist">{([['docx', 'DOCX', t('Word file in one column, with your colours, links and photo', 'Plik Word w jednej kolumnie, z kolorami, linkami i zdjęciem')], ['txt', 'TXT', t('Text to paste into a form', 'Tekst do wklejenia w formularz')], ['png', 'PNG', t('Picture of the pages', 'Obraz stron')], ['json', 'JSON', t('This CV with its design, to open again here', 'To CV z wyglądem, do ponownego otwarcia tutaj')], ['resume', 'JSON Resume', t('Open format other tools read', 'Otwarty format dla innych narzędzi')], ['all', t('Backup', 'Kopia'), t('All your CVs in one file', 'Wszystkie Twoje CV w jednym pliku')]] as const).map(([k, label, hint]) => <li key={k}><button type="button" aria-busy={busy === k || undefined} disabled={inLetter && (k === 'json' || k === 'resume')} onClick={() => void save(k)}><b>{label}</b><span>{hint}</span><Icon name="download" /></button></li>)}</ul>
        </Dialog>
      )}
      {dialog === 'rename' && <Rename name={doc.name} title={t('Name of this CV', 'Nazwa tego CV')} save={t('Save', 'Zapisz')} close={t('Close', 'Zamknij')} onDone={(v) => { if (v) edit((d) => ({ ...d, name: v }), false); setDialog(null); }} />}
      {dialog === 'versions' && <Versions onClose={() => setDialog(null)} onRestore={(id) => { edit((d) => restoreVersion(addVersion(d, t('Before going back', 'Przed przywróceniem')), id), false); setRev((n) => n + 1); setDialog(null); toast.show({ text: t('Version restored', 'Przywrócono wersję'), action: t('Undo', 'Cofnij'), run: doUndo }); }} />}
      {dialog === 'compare' && <Compare onClose={() => setDialog(null)} onVersions={() => setDialog('versions')} />}
      {(printing || dialog === 'export') && createPortal(<div id={printing ? 'print-root' : 'png-root'} aria-hidden="true" style={printing ? undefined : { position: 'fixed', left: -10000, top: 0, width: 900, visibility: 'hidden' }}><Paper settings={doc.settings} zoom={1} stamp={doc}>{plainSheet}</Paper></div>, document.body)}
      {toast.node}
    </EditorContext.Provider>
  );
}

function Rename({ name, title, save, close, onDone }: { name: string; title: string; save: string; close: string; onDone: (v: string) => void }) {
  const [v, setV] = useState(name);
  return <Dialog title={title} closeLabel={close} width={420} onClose={() => onDone('')} footer={<Button kind="primary" size={40} onClick={() => onDone(v.trim())}>{save}</Button>}><form onSubmit={(e) => { e.preventDefault(); onDone(v.trim()); }}><Field label={title} hideLabel value={v} onChange={setV} autoFocus /></form></Dialog>;
}
function Versions({ onClose, onRestore }: { onClose: () => void; onRestore: (id: string) => void }) {
  const { doc, edit, t, uiLang } = useEditor();
  const [name, setName] = useState('');
  return (
    <Dialog title={t('Versions of this CV', 'Wersje tego CV')} closeLabel={t('Close', 'Zamknij')} onClose={onClose}>
      <form className="quick" onSubmit={(e) => { e.preventDefault(); edit((d) => addVersion(d, name.trim() || t('Version', 'Wersja')), false); setName(''); }}><Field label={t('Name of the present state', 'Nazwa obecnego stanu')} placeholder={t('Sent to…', 'Wysłane do…')} value={name} onChange={setName} /><Button type="submit" kind="primary">{t('Save', 'Zapisz')}</Button></form>
      <ul className="versions">{doc.versions.map((v) => <li key={v.id}><span><b>{v.name}</b><small>{new Date(v.at).toLocaleString(uiLang, { dateStyle: 'medium', timeStyle: 'short' })}</small></span><Button size={36} onClick={() => onRestore(v.id)}>{t('Restore', 'Przywróć')}</Button><IconButton icon="trash" kind="quiet" end label={`${t('Delete', 'Usuń')}: ${v.name}`} onClick={() => edit((d) => ({ ...d, versions: d.versions.filter((x) => x.id !== v.id) }), false)} /></li>)}</ul>
      {!doc.versions.length && <p className="note">{t('Save the state you sent to an employer, then keep editing. You can go back any time.', 'Zapisz stan wysłany do pracodawcy i pracuj dalej. Zawsze możesz do niego wrócić.')}</p>}
    </Dialog>
  );
}
