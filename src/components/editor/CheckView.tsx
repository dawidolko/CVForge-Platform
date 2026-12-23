'use client';
/* The CV check: result by area with reasons, every finding with its place and a safe correction, and the fit to an advert. */
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '@/lib/model';
import { runCheck, type Area, type CheckResult, type Finding } from '@/lib/check';
import { matchAdvert } from '@/lib/check/advert';
import { AREA_TEXT, say } from '@/lib/check/texts';
import { getPath } from '@/lib/ops';
import { textLines } from '@/lib/text';
import { Icon } from '../ui/icons';
import { Area as TextArea, Button, Segmented } from '../ui/kit';
import type { Mark } from './Canvas';
import { useEditor } from './context';

const LEVEL = { high: 'bad', mid: 'warn', low: 'low' } as const;
export const severityName = (s: Finding['severity'], lang: Locale) => ({ high: ['Important', 'Ważne'], mid: ['Worth fixing', 'Do poprawy'], low: ['Detail', 'Drobiazg'] })[s][lang === 'pl' ? 1 : 0];

/** Areas as bars of passed rules; the numbers are counts anyone can recount. */
export function AreaBars({ result, lang, current, onPick, before }: { result: CheckResult; lang: Locale; current?: Area | 'all'; onPick?: (a: Area) => void; before?: CheckResult | null }) {
  return (
    <ul className="areas">
      {result.areas.map((a) => {
        const was = before?.areas.find((x) => x.area === a.area)?.passed;
        const inner = <><span className="an">{AREA_TEXT[lang][a.area][0]}</span><span className="ac">{a.passed}<i> / {a.total}</i>{was !== undefined && was !== a.passed && <em className={a.passed > was ? 'up' : 'dn'}>{a.passed > was ? '+' : '−'}{Math.abs(a.passed - was)}</em>}</span><span className="ab"><i style={{ width: `${(a.passed / a.total) * 100}%` }} className={a.findings.some((f) => f.severity === 'high') ? 'bad' : a.findings.some((f) => f.severity === 'mid') ? 'warn' : ''} /></span></>;
        return <li key={a.area}>{onPick ? <button type="button" aria-pressed={current === a.area} onClick={() => onPick(a.area)}>{inner}</button> : <div>{inner}</div>}</li>;
      })}
    </ul>
  );
}

export function CheckView({ pages, setMarks, start, onShow }: { pages: number; setMarks: (m: Mark[]) => void; start: { result: CheckResult } | null; onShow: () => void }) {
  const ed = useEditor();
  const { doc, t, uiLang } = ed;
  const [tab, setTab] = useState<'cv' | 'advert' | 'robot'>('cv');
  const [area, setArea] = useState<Area | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const result = useMemo(() => runCheck({ resume: doc.resume, settings: doc.settings, lang: doc.lang, pages, ignored: doc.ignored }), [doc, pages]);
  const needs = useMemo(() => (tab === 'advert' && doc.advert.trim() ? matchAdvert(doc.resume, doc.advert, doc.lang) : []), [tab, doc]);
  const shown = result.findings.filter((f) => area === 'all' || f.area === area).sort((a, b) => 'high mid low'.indexOf(a.severity) - 'high mid low'.indexOf(b.severity));
  const active = shown.find((f) => f.id === open);
  useEffect(() => {
    if (tab !== 'cv') return setMarks([]);
    setMarks(active?.path ? [{ path: active.path, text: active.text, level: 'look' }] : shown.filter((f) => f.path && f.severity !== 'low').map((f) => ({ path: f.path!, text: f.text, level: f.severity === 'high' ? 'bad' : 'warn' })));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, area, tab, result, setMarks]);
  const apply = (f: Finding) => {
    ed.edit((d) => ({ ...d, resume: f.fix?.resume ? f.fix.resume(d.resume) : d.resume, settings: f.fix?.settings ? { ...d.settings, ...f.fix.settings } : d.settings }), false);
    setOpen(null);
    ed.toast({ text: t('Corrected', 'Poprawione'), action: t('Undo', 'Cofnij'), run: ed.undo });
  };
  const reveal = (path: string) => {
    onShow();
    requestAnimationFrame(() => (document.querySelector(`#live-sheet [data-path="${CSS.escape(path)}"]`) ?? document.querySelector(`#live-sheet [data-sec="${CSS.escape(path.split(':')[1] ?? '')}"]`))?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  };
  const quick = result.findings.filter((f) => f.fix && f.area === 'language' && f.severity === 'low');
  return (
    <div className="pad stack check-panel">
      <div><h2 className="big">{t('CV check', 'Sprawdzenie CV')}</h2>
        <p className="note">{t(`${result.passed} of ${result.total} rules are met. Each rule is written out below; there is no hidden score.`, `Spełnione reguły: ${result.passed} z ${result.total}. Każda jest opisana poniżej, nie ma ukrytej punktacji.`)}</p></div>
      <Segmented tabs label={t('What to check', 'Co sprawdzić')} value={tab} onChange={setTab} options={[{ value: 'cv', label: t('The CV', 'CV') }, { value: 'advert', label: t('Job advert', 'Ogłoszenie') }, { value: 'robot', label: t('As text', 'Jako tekst') }]} />
      {tab === 'cv' && (
        <>
          <AreaBars result={result} lang={uiLang} current={area} before={start?.result} onPick={(a) => { setArea(a === area ? 'all' : a); setOpen(null); }} />
          {area === 'all' && result.top.length > 0 && (
            <div className="topthree"><h3>{t('What brings the most', 'Co da najwięcej')}</h3>
              <ol>{result.top.map((f) => <li key={f.id}><button type="button" onClick={() => { setOpen(f.id); if (f.path) reveal(f.path); document.getElementById(`f-${f.id}`)?.scrollIntoView({ block: 'nearest' }); }}>{say(f.rule, uiLang, f).title}</button></li>)}</ol></div>
          )}
          {area !== 'all' && <p className="note">{AREA_TEXT[uiLang][area][1]} <button type="button" className="textbtn" onClick={() => setArea('all')}>{t('Show all areas', 'Pokaż wszystkie obszary')}</button></p>}
          {quick.length > 1 && area !== 'machine' && <Button icon="wand" size={40} onClick={() => { ed.edit((d) => { let r = d.resume; for (let i = 0; i < 40; i++) { const f = runCheck({ resume: r, settings: d.settings, lang: d.lang, pages, ignored: d.ignored }).findings.find((x) => x.fix?.resume && x.area === 'language' && x.severity === 'low'); if (!f) break; r = f.fix!.resume!(r); } return { ...d, resume: r }; }, false); ed.toast({ text: t('Typography corrected', 'Typografia poprawiona'), action: t('Undo', 'Cofnij'), run: ed.undo }); }}>{t(`Correct typography (${quick.length})`, `Popraw typografię (${quick.length})`)}</Button>}
          <ul className="finds">
            {shown.map((f) => {
              const text = say(f.rule, uiLang, f);
              const now = f.path && f.fix?.after ? getPath(doc.resume, f.path) : '';
              return (
                <li key={f.id} id={`f-${f.id}`} className={`find ${LEVEL[f.severity]}`}>
                  <button type="button" className="fhead" aria-expanded={open === f.id} onClick={() => { const next = open === f.id ? null : f.id; setOpen(next); if (next && f.path && matchMedia('(min-width: 1000px)').matches) reveal(f.path); }}>
                    <i className="fdot" /><span>{text.title}<small>{severityName(f.severity, uiLang)}</small></span><Icon name={open === f.id ? 'up' : 'down'} /></button>
                  {open === f.id && (
                    <div className="fbody"><p>{text.why}</p>
                      {f.fix?.after !== undefined && f.fix.after !== '' && <dl className="diff"><dt>{t('Now', 'Teraz')}</dt><dd>{now || f.text || f.note}</dd><dt>{t('After', 'Po zmianie')}</dt><dd>{f.fix.after}</dd></dl>}
                      <div className="facts">{f.fix && <Button kind="primary" size={36} icon="check" onClick={() => apply(f)}>{t('Correct', 'Popraw')}</Button>}
                        {f.path && <Button size={36} icon="eye" onClick={() => reveal(f.path!)}>{t('Show on the sheet', 'Pokaż na kartce')}</Button>}
                        <Button size={36} kind="quiet" onClick={() => { ed.edit((d) => ({ ...d, ignored: [...d.ignored, f.id] }), false); setOpen(null); ed.toast({ text: t('Ignored', 'Pominięto'), action: t('Undo', 'Cofnij'), run: ed.undo }); }}>{t('Ignore', 'Pomiń')}</Button></div></div>
                  )}
                </li>
              );
            })}
          </ul>
          {!shown.length && <p className="callout good"><Icon name="check" />{t('Nothing to correct here.', 'Tu nie ma nic do poprawy.')}</p>}
          {result.ignored.length > 0 && <p className="note">{t(`Ignored: ${result.ignored.length}.`, `Pominięte: ${result.ignored.length}.`)} <button type="button" className="textbtn" onClick={() => ed.edit((d) => ({ ...d, ignored: [] }), false)}>{t('Bring back', 'Przywróć')}</button></p>}
        </>
      )}
      {tab === 'advert' && (
        <>
          <TextArea label={t('Text of the job advert', 'Treść ogłoszenia')} rows={doc.advert ? 5 : 10} value={doc.advert} onChange={(advert) => ed.edit((d) => ({ ...d, advert }))} placeholder={t('Paste the whole advert with its headings', 'Wklej całe ogłoszenie razem z nagłówkami')} hint={t('It stays on this device, saved with this CV.', 'Zostaje na tym urządzeniu, zapisane przy tym CV.')} />
          {doc.advert.trim() !== '' && !needs.length && <p className="callout warn">{t('No requirements were recognised. Paste the part of the advert that lists them.', 'Nie rozpoznano wymagań. Wklej tę część ogłoszenia, która je wymienia.')}</p>}
          {[true, false].map((must) => { const list = needs.filter((n) => n.must === must); return list.length > 0 && (
            <div key={String(must)}><h3 className="sub">{must ? t('Required', 'Wymagane') : t('Nice to have', 'Mile widziane')} <span>{t(`${list.filter((n) => n.status === 'proven').length} of ${list.length} shown in the CV`, `w CV widać ${list.filter((n) => n.status === 'proven').length} z ${list.length}`)}</span></h3>
              <ul className="needs">{list.map((n, i) => (
                <li key={i} className={n.status}><Icon name={n.status === 'proven' ? 'check' : n.status === 'partly' ? 'minus' : 'close'} />
                  <div><b>{n.text}</b><small>{n.status === 'proven' ? t('Shown in:', 'Widać w:') : n.status === 'partly' ? t(`Partly. Not found: ${n.missing.slice(0, 5).join(', ')}.`, `Częściowo. Nie znaleziono: ${n.missing.slice(0, 5).join(', ')}.`) : t('Not found in the CV. Add it only if it is true of you.', 'Nie znaleziono w CV. Dopisz tylko wtedy, gdy to prawda.')}</small>
                    {n.proof.slice(0, 2).map((p) => <button key={p.path} type="button" className="textbtn proof" onClick={() => { setMarks([{ path: p.path, level: 'look' }]); reveal(p.path); }}>{p.text.slice(0, 70)}</button>)}</div></li>
              ))}</ul></div>); })}
        </>
      )}
      {tab === 'robot' && (
        <><p className="note">{t('This is what is left when a program removes the design. Check that the order makes sense and nothing is missing.', 'Tyle zostaje, gdy program usunie wygląd. Sprawdź, czy kolejność ma sens i czy niczego nie brakuje.')}</p>
          <ol className="robot">{textLines(doc.resume, doc.settings, doc.lang).map((l, i) => <li key={i} className={l.kind}>{l.text}</li>)}</ol></>
      )}
    </div>
  );
}
