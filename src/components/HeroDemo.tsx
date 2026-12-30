'use client';
/*
 * The first screen: one real CV lying on a cutting mat with a centimetre scale. Any text on it can be rewritten in place,
 * the template and the colour change beside it, and all three go along into the editor. A file can be opened from here too.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CvDoc, Locale, Resume, TemplateId } from '@/lib/model';
import type { Path } from '@/lib/ops';
import { makeDoc, storeDoc } from '@/lib/library';
import { templateInfo, templateSettings } from '@/lib/templates';
import { sampleResume } from '@/content/sample';
import { Sheet } from './cv/Sheet';
import { EditorContext, type EditorApi } from './editor/context';
import { EditableText } from './editor/Editable';

const COLOURS = [['#0e6b54', 'Green', 'Zieleń'], ['#1f3a5f', 'Navy', 'Granat'], ['#b02a1e', 'Red', 'Czerwień'], ['#7a2048', 'Wine', 'Wino'], ['#1b1f26', 'Ink', 'Atrament']] as const;
export const HERO_TEMPLATES: TemplateId[] = ['passport', 'modern', 'sidebar', 'gazette', 'quarter', 'signal'];

export type HeroText = { sheet: string; template: string; colour: string; start: string; load: string; loadHint: string; busy: string; scan: string; bad: Record<'type' | 'empty' | 'broken', string> };

const Scale = ({ to, side }: { to: number; side: 'top' | 'left' }) => (
  <div className={`matscale ${side}`} aria-hidden="true">{Array.from({ length: to + 1 }, (_, i) => <i key={i} style={{ '--n': i } as React.CSSProperties}>{i}</i>)}</div>
);

export function HeroDemo({ lang, t, builder, children }: { lang: Locale; t: HeroText; builder: string; children: React.ReactNode }) {
  const [id, setId] = useState<TemplateId>('passport');
  const [accent, setAccent] = useState<string | null>(null);
  const [base] = useState(() => sampleResume(lang));
  const [resume, setResume] = useState<Resume>(base);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [scan, setScan] = useState<number | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const wanted = useRef<{ path: Path; start: boolean } | null>(null);
  const settings = useMemo(() => ({ ...templateSettings(id), ...(accent ? { accent } : {}) }), [id, accent]);

  useEffect(() => {
    const want = wanted.current;
    const el = want && sheet.current?.querySelector<HTMLElement>(`[data-path="${CSS.escape(want.path)}"]`);
    if (!want || !el) return;
    wanted.current = null;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(want.start);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
  });

  const api = useMemo<EditorApi>(() => {
    const nothing = () => {};
    return {
      doc: { resume, settings, lang } as CvDoc, lang, uiLang: lang, t: (en, pl) => (lang === 'pl' ? pl : en), edit: nothing, setResume: (change) => setResume(change), set: nothing,
      selected: null, select: nothing, openForm: nothing, focus: (path, start = false) => { wanted.current = { path, start }; }, toast: nothing, undo: nothing, openPhoto: nothing, rev: 0,
    };
  }, [resume, settings, lang]);

  const carry = () => {
    try { sessionStorage.setItem('cvforge:start', JSON.stringify({ accent: settings.accent, ...(resume === base ? {} : { resume }) })); } catch { /* storage switched off: the template alone goes over */ }
  };
  const take = async (file?: File | null) => {
    if (!file) return;
    setBusy(true); setError('');
    try {
      const { importFile } = await import('@/lib/importFile');
      const got = await importFile(file, setScan);
      const doc = got.docs ? null : makeDoc(got.resume.contact.fullName || file.name.replace(/\.\w+$/, ''), lang, got.resume, got.settings ?? settings);
      storeDoc(lang, ...(got.docs ?? [doc!]));
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.href = `${builder}#${got.scanned ? 'scanned' : 'imported'}`;
    } catch (e) { setBusy(false); setScan(null); setError(t.bad[(e as { reason?: 'type' }).reason ?? 'broken'] ?? t.bad.broken); }
  };

  return (
    <div className="wrap herogrid">
      <div className="herotext">
        {children}
        <div className="ctas">
          <a className="btn s48 onmat" href={`${builder}?template=${id}`} onClick={carry}>{t.start}</a>
          <button type="button" className="btn s48 matline" aria-busy={busy || undefined} disabled={busy} onClick={() => input.current?.click()}>{scan !== null ? `${t.scan} ${Math.round(scan * 100)}%` : busy ? t.busy : t.load}</button>
          <input ref={input} type="file" hidden accept=".pdf,.docx,.json,.zip,.csv" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <p className="herohint">{t.loadHint}</p>
        <p role="alert" className="heroerr">{error}</p>
        <div className="herotools">
          <fieldset><legend>{t.template}</legend><div className="hpicks">{HERO_TEMPLATES.map((x) => <label key={x}><input type="radio" name="hero-template" className="sr-only" checked={id === x} onChange={() => setId(x)} /><span>{templateInfo(x).name[lang]}</span></label>)}</div></fieldset>
          <fieldset><legend>{t.colour}</legend><div className="hcolours">{COLOURS.map(([c, en, pl]) => <label key={c} title={lang === 'pl' ? pl : en}><input type="radio" name="hero-colour" className="sr-only" checked={settings.accent === c} onChange={() => setAccent(c)} /><span className="hsw" style={{ '--sw': c } as React.CSSProperties} /><span className="sr-only">{lang === 'pl' ? pl : en}</span></label>)}</div></fieldset>
        </div>
      </div>
      <div className="desk">
        <div className="mat">
          <Scale to={21} side="top" /><Scale to={29} side="left" />
          <div ref={sheet} className="livesheet" role="group" aria-label={t.sheet} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setLive(true); }}>
            <EditorContext.Provider value={api}><Sheet resume={resume} settings={settings} lang={lang} {...(live ? { T: EditableText, edit: true } : {})} /></EditorContext.Provider>
          </div>
        </div>
      </div>
    </div>
  );
}
