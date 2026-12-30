'use client';
/* Suggestions for a summary, points and skills, chosen by trade.
   guess: The trade whose name shares the longest beginning of a word with the job title. */
import { useMemo, useState } from 'react';
import type { Entry, Section } from '@/lib/model';
import { emptyEntry } from '@/lib/model';
import { addLine, ideas } from '@/lib/ideas';
import { mapEntry, mapSection } from '@/lib/ops';
import { FIELD_NAMES, FIELD_TRADES, FIELDS } from '@/content/trades';
import { TRADE_NAMES } from '@/content/tradeNames';
import { Icon } from '../ui/icons';
import { Button, Dialog, Select } from '../ui/kit';
import { useEditor } from './context';

export function guess(title: string, names: Record<string, string>): string {
  const words = title.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 3);
  const score = (name: string) => Math.max(0, ...name.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 3).flatMap((n) => words.map((w) => { let i = 0; while (i < n.length && n[i] === w[i]) i++; return i >= 4 ? i : 0; })));
  const best = Object.entries(names).map(([id, name]) => [id, score(name)] as const).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] ? best[0] : 'office-worker';
}

export function IdeasButton({ section, entry }: { section: Section; entry?: Entry }) {
  const { t } = useEditor();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon="wand" size={40} onClick={() => setOpen(true)}>{t('Show suggestions', 'Pokaż propozycje')}</Button>
      {open && <IdeasDialog section={section} entry={entry} onClose={() => setOpen(false)} />}
    </>
  );
}

function IdeasDialog({ section, entry, onClose }: { section: Section; entry?: Entry; onClose: () => void }) {
  const { t, lang, uiLang, doc: { resume }, setResume } = useEditor();
  const names = TRADE_NAMES[lang];
  const [trade, setTrade] = useState(() => guess(entry?.title || resume.contact.jobTitle, names));
  const [added, setAdded] = useState<string[]>([]);
  const kind = section.kind === 'summary' ? 'summaries' : section.kind === 'skills' ? 'skills' : 'points';
  const list = useMemo(() => ideas(trade, lang)[kind], [trade, lang, kind]);
  const have = section.entries.map((e) => e.title.trim().toLowerCase());
  const take = (line: string) => {
    setAdded((a) => [...a, line]);
    setResume((r) => (kind === 'skills' ? mapSection(r, section.id, (s) => ({ ...s, entries: [...s.entries.filter((e) => e.title.trim()), emptyEntry({ title: line })] }))
      : entry ? mapEntry(r, entry.id, (e) => ({ ...e, text: addLine(e.text, line) })) : mapSection(r, section.id, (s) => ({ ...s, text: kind === 'summaries' ? line : addLine(s.text, line) }))), false);
  };
  return (
    <Dialog title={kind === 'summaries' ? t('Suggested summaries', 'Propozycje podsumowania') : kind === 'skills' ? t('Suggested skills', 'Propozycje umiejętności') : t('Suggested points', 'Propozycje punktów')} closeLabel={t('Close', 'Zamknij')} width={620} onClose={onClose}
      footer={<Button kind="primary" size={40} onClick={onClose}>{t('Done', 'Gotowe')}</Button>}>
      <div className="stack">
        {kind !== 'summaries' && <Select label={t('Trade', 'Zawód')} value={trade} onChange={(v) => { setTrade(v); setAdded([]); }} options={FIELDS.flatMap((f) => FIELD_TRADES[f].map((id) => ({ value: id, label: `${names[id]} (${FIELD_NAMES[uiLang][f].toLowerCase()})` })))} />}
        <p className="note">{kind === 'skills' ? t('Add only what you can really do. An interviewer will ask.', 'Dodaj tylko to, co naprawdę umiesz. Na rozmowie o to zapytają.') : t('Put your own facts in place of the brackets. The check reminds you of those that stay.', 'W miejsce nawiasów wpisz swoje dane. Sprawdzanie przypomni o tych, które zostaną.')}</p>
        <ul className={kind === 'skills' ? 'ideas tagsy' : 'ideas'}>
          {list.map((line) => {
            const on = added.includes(line) || have.includes(line.toLowerCase());
            return <li key={line}><button type="button" disabled={on} onClick={() => take(line)}><Icon name={on ? 'check' : 'plus'} /><span>{line.split(/(\[[^\]]+\])/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</span></button></li>;
          })}
        </ul>
        {kind === 'summaries' && <p className="note">{t('Choosing one replaces the present summary. Undo brings it back.', 'Wybór zastępuje obecne podsumowanie. Cofnij je przywróci.')}</p>}
      </div>
    </Dialog>
  );
}
