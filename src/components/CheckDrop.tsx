'use client';
/* The checker page: reads a dropped file on the device and lists what to correct. The engine is fetched only when a file is chosen.
   areas: Type size, margins and contrast belong to the original file, not to our sheet, so they are left out
   here; so is machine reading of a scanned file, where the text comes from our own reading of the picture.
   A full load, so the editor's own code starts from the saved copy. */
import { useRef, useState } from 'react';
import type { Locale, Resume, Settings } from '@/lib/model';
import type { Area, Finding } from '@/lib/check';
import type { Need } from '@/lib/check/advert';
import { Icon } from './ui/icons';

type T = { drop: string; or: string; local: string; busy: string; scan: string; scannedH: string; scanned: string; again: string; openIt: string; rules: string; of: string; advert: string; compare: string; shown: string; partly: string; missing: string; bad: Record<'type' | 'empty' | 'broken', string> };
type Out = { name: string; scanned: boolean; resume: Resume; settings?: Settings; passed: number; total: number; areas: { area: Area; name: string; passed: number; total: number; findings: (Finding & { title: string; why: string })[] }[] };

export function CheckDrop({ lang, t, builder }: { lang: Locale; t: T; builder: string }) {
  const [out, setOut] = useState<Out | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'over'>('idle');
  const [error, setError] = useState('');
  const [scan, setScan] = useState<number | null>(null);
  const [advert, setAdvert] = useState('');
  const [needs, setNeeds] = useState<Need[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLDivElement>(null);

  const take = async (file?: File | null) => {
    if (!file) return;
    setState('busy'); setError('');
    try {
      const [{ importFile }, { runCheck }, { AREA_TEXT, say }, { DEFAULT_SETTINGS }] = await Promise.all([import('@/lib/importFile'), import('@/lib/check'), import('@/lib/check/texts'), import('@/lib/model')]);
      const { resume, settings, scanned = false } = await importFile(file, setScan);
      const r = runCheck({ resume, settings: DEFAULT_SETTINGS, lang });
      const areas = r.areas.filter((a) => a.area !== 'form' && !(scanned && a.area === 'machine')).map((a) => ({ area: a.area, name: AREA_TEXT[lang][a.area][0], passed: a.passed, total: a.total, findings: a.findings.map((f) => ({ ...f, ...say(f.rule, lang, f) })) }));
      setOut({ name: file.name, scanned, resume, settings, passed: areas.reduce((n, a) => n + a.passed, 0), total: areas.reduce((n, a) => n + a.total, 0), areas });
      requestAnimationFrame(() => result.current?.focus());
    } catch (e) { setError(t.bad[(e as { reason?: 'type' }).reason ?? 'broken'] ?? t.bad.broken); } finally { setState('idle'); setScan(null); }
  };
  const compare = async (text: string) => { setAdvert(text); if (!out) return; const { matchAdvert } = await import('@/lib/check/advert'); setNeeds(text.trim() ? matchAdvert(out.resume, text, lang) : []); };
  const open = async () => {
    const [{ makeDoc, storeDoc }, { templateSettings }] = await Promise.all([import('@/lib/library'), import('@/lib/templates')]);
    storeDoc(lang, { ...makeDoc(out!.resume.contact.fullName || out!.name, lang, out!.resume, out!.settings ?? templateSettings('classic')), advert });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.href = `${builder}#check`;
  };
  return (
    <div className="checkbox">
      <input ref={input} type="file" accept=".pdf,.docx" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      {!out && <button type="button" className={`bigdrop ${state === 'over' ? 'over' : ''}`} aria-busy={state === 'busy' || undefined} onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setState('over'); }} onDragLeave={() => setState('idle')} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files[0]); }}>
        <Icon name="upload" /><b>{scan !== null ? `${t.scan} ${Math.round(scan * 100)}%` : state === 'busy' ? `${t.busy}…` : t.drop}</b><span>{t.or}</span><small>{t.local}</small></button>}
      <p role="alert" className="dropbad">{error}</p>
      {out && (
        <div ref={result} tabIndex={-1} className="result">
          <div className="reshead"><div><b>{out.name}</b><span>{out.passed} {t.of} {out.total} {t.rules}</span></div><button type="button" className="btn s40" onClick={() => { setOut(null); setNeeds([]); }}>{t.again}</button><button type="button" className="btn primary s40" onClick={() => void open()}>{t.openIt}</button></div>
          {out.scanned && <div className="scanned"><b>{t.scannedH}</b><p>{t.scanned}</p></div>}
          {out.areas.map((a) => (
            <details key={a.area} open={a.findings.some((f) => f.severity !== 'low')}><summary><span>{a.name}</span><i><i style={{ width: `${(a.passed / a.total) * 100}%` }} /></i><span className="num">{a.passed}/{a.total}</span><Icon name="down" /></summary>
              <ul>{a.findings.length ? a.findings.slice(0, 12).map((f) => <li key={f.id} className={f.severity}><b>{f.title}</b><span>{f.why}</span></li>) : <li className="ok"><Icon name="check" /></li>}</ul></details>
          ))}
          <label className="field"><span className="lab">{t.advert}</span><textarea className="input" rows={5} value={advert} onChange={(e) => void compare(e.target.value)} /></label>
          {needs.length > 0 && <div><h3>{t.compare}</h3><ul className="needlist">{needs.map((n, i) => <li key={i} className={n.status}><span className={`badge ${n.status === 'proven' ? 'good' : n.status === 'partly' ? 'warn' : 'bad'}`}>{n.status === 'proven' ? t.shown : n.status === 'partly' ? t.partly : t.missing}</span>{n.text}</li>)}</ul></div>}
        </div>
      )}
    </div>
  );
}
