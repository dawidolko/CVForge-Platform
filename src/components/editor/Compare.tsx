'use client';
/* The CV before and after: a saved version against the present sheet, under one slider or side by side.
   Both sheets keep one height, so the divider cuts the same place of the page. */
import { useMemo, useState } from 'react';
import { runCheck } from '@/lib/check';
import { visibleSections } from '@/lib/model';
import { Paper } from '../cv/Paper';
import { Sheet } from '../cv/Sheet';
import { Button, Dialog, Segmented, Select } from '../ui/kit';
import { useEditor } from './context';

export function Compare({ onClose, onVersions }: { onClose: () => void; onVersions: () => void }) {
  const { t, doc, uiLang } = useEditor();
  const [id, setId] = useState(doc.versions.at(-1)?.id ?? '');
  const [view, setView] = useState<'slide' | 'side'>('slide');
  const [cut, setCut] = useState(50);
  const old = doc.versions.find((v) => v.id === id);
  const facts = useMemo(() => {
    if (!old) return null;
    const of = (x: Pick<typeof doc, 'resume' | 'settings'>) => {
      const check = runCheck({ resume: x.resume, settings: x.settings, lang: doc.lang });
      const text = visibleSections(x.resume).flatMap((s) => [s.text, ...s.entries.filter((e) => !e.hidden).flatMap((e) => [e.title, e.org, e.text])]).join(' ');
      return [`${check.passed} / ${check.total}`, String(check.findings.length), String(text.split(/\s+/).filter(Boolean).length)];
    };
    const [a, b] = [of(old), of(doc)];
    return [t('Rules passed', 'Spełnione reguły'), t('Findings', 'Uwagi'), t('Words', 'Słowa')].map((name, i) => ({ name, from: a[i], to: b[i] }));
  }, [old, doc, t]);
  return (
    <Dialog title={t('Before and after', 'Przed i po')} closeLabel={t('Close', 'Zamknij')} width={1080} onClose={onClose}>
      {!old ? (
        <div className="stack"><p>{t('There is no saved version to compare with yet. Save the present state, change the CV and come back here.', 'Nie ma jeszcze zapisanej wersji do porównania. Zapisz obecny stan, zmień CV i wróć tutaj.')}</p><div><Button kind="primary" size={40} icon="history" onClick={onVersions}>{t('Save a version', 'Zapisz wersję')}</Button></div></div>
      ) : (
        <>
          <div className="cmpbar">
            <Select label={t('Before', 'Przed')} value={id} onChange={setId} options={doc.versions.map((v) => ({ value: v.id, label: `${v.name}, ${new Date(v.at).toLocaleString(uiLang, { dateStyle: 'short', timeStyle: 'short' })}` }))} />
            <Segmented label={t('View', 'Widok')} value={view} onChange={setView} options={[{ value: 'slide', label: t('Slider', 'Suwak') }, { value: 'side', label: t('Side by side', 'Obok siebie') }]} />
          </div>
          <dl className="cmpfacts">{facts!.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.from !== f.to && <span>{f.from}</span>}<b>{f.to}</b></dd></div>)}</dl>
          <div className={`cmp ${view}`} style={{ '--cut': `${cut}%` } as React.CSSProperties}>
            <figure className="a"><figcaption>{t('Before', 'Przed')}</figcaption><div inert><Paper settings={old.settings} stamp={old}><Sheet resume={old.resume} settings={old.settings} lang={doc.lang} /></Paper></div></figure>
            <figure className="b"><figcaption>{t('After', 'Po')}</figcaption><div inert><Paper settings={doc.settings} stamp={doc}><Sheet resume={doc.resume} settings={doc.settings} lang={doc.lang} /></Paper></div></figure>
            {view === 'slide' && <input type="range" min={0} max={100} value={cut} onChange={(e) => setCut(Number(e.target.value))} aria-label={t('How much of the earlier CV shows', 'Jaka część wcześniejszego CV jest widoczna')} />}
          </div>
        </>
      )}
    </Dialog>
  );
}
