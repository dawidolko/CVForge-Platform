'use client';
/* The working sheet of the home page: pick a template or a colour, type your name, then carry both into the editor. */
import { useState } from 'react';
import type { Locale, TemplateId } from '@/lib/model';
import { templateSettings } from '@/lib/templates';
import { sampleResume } from '@/content/sample';
import { Sheet } from './cv/Sheet';
import { Icon } from './ui/icons';

const COLOURS = [['#0e6b54', 'Green', 'Zieleń'], ['#1f3a5f', 'Navy', 'Granat'], ['#b02a1e', 'Red', 'Czerwień'], ['#1b1f26', 'Ink', 'Atrament']] as const;

export function HeroDemo({ lang, picks, t }: { lang: Locale; picks: { id: TemplateId; name: string }[]; t: { sheet: string; template: string; colour: string; photo: string; open: string; hint: string; name: string } }) {
  const [id, setId] = useState<TemplateId>('passport');
  const [accent, setAccent] = useState<string>('#0e6b54');
  const [photo, setPhoto] = useState(true);
  const [name, setName] = useState('');
  const [base] = useState(() => sampleResume(lang));
  const resume = { ...base, contact: { ...base.contact, fullName: name || base.contact.fullName }, photo: { ...base.photo, hidden: !photo } };
  return (
    <div className="demo">
      <div className="demobar">
        <div className="demotabs" role="radiogroup" aria-label={t.template}>{picks.map((p) => <button key={p.id} type="button" role="radio" aria-checked={id === p.id} onClick={() => setId(p.id)}>{p.name}</button>)}</div>
        <div className="swatches" role="radiogroup" aria-label={t.colour}>{COLOURS.map(([c, en, pl]) => <button key={c} type="button" role="radio" aria-checked={accent === c} aria-label={lang === 'pl' ? pl : en} className="swatch" style={{ '--sw': c } as React.CSSProperties} onClick={() => setAccent(c)} />)}</div>
      </div>
      <div className="demosheet" role="group" aria-label={t.sheet}><div className="thumb" inert><Sheet resume={resume} settings={{ ...templateSettings(id), accent }} lang={lang} /></div></div>
      <div className="demofoot">
        <label className="field"><span className="lab">{t.name}</span><input className="input" value={name} placeholder={base.contact.fullName} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="off" /></label>
        <label className="switch"><span>{t.photo}</span><input type="checkbox" role="switch" checked={photo} onChange={(e) => setPhoto(e.target.checked)} /></label>
        <a className="btn s40" href={`${lang === 'pl' ? '/pl/kreator/' : '/builder/'}?template=${id}`} onClick={() => { try { sessionStorage.setItem('cvforge:start', JSON.stringify({ accent, name, photo })); } catch { /* storage switched off: the template alone goes over */ } }}>{t.open}<Icon name="right" /></a>
      </div>
    </div>
  );
}
