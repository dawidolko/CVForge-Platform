'use client';
/* The cover letter: its form and its texts edited on the sheet. Name, contact and design come from the CV. */
import { useLayoutEffect, useRef } from 'react';
import type { Letter } from '@/lib/model';
import { Area, Button, Field } from '../ui/kit';
import type { LetterPart } from '../cv/Letter';
import { useEditor } from './context';

/** One part of the letter, typed straight on the sheet as plain text. */
export const LetterText: LetterPart = ({ part, value, className = '', multi }) => {
  const { edit, t, lang } = useEditor();
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { const el = ref.current; if (el && el.innerText.replace(/\n$/, '') !== value && (document.activeElement !== el || !value)) el.textContent = value; });
  const hint: Record<keyof Letter, string> = {
    city: t('Town', 'Miejscowość'), date: t('date', 'data'), recipient: t('Name of the recipient', 'Imię i nazwisko adresata'), company: t('Company', 'Nazwa firmy'), subject: t('Subject: position and reference', 'Temat: stanowisko i numer oferty'), greeting: t('Dear …,', 'Szanowni Państwo,'),
    body: t('Click and write. First what you apply for and why, then one proof that answers the advert, at the end when you can start.', 'Kliknij i pisz. Najpierw o co się ubiegasz i dlaczego, potem jeden dowód, który odpowiada na ogłoszenie, na końcu od kiedy możesz zacząć.'), closing: t('Yours sincerely,', 'Z poważaniem'),
  };
  return (
    <p ref={ref} className={`ed ${className}`} data-hint={hint[part]} data-letter={part} contentEditable="plaintext-only" suppressContentEditableWarning role="textbox" aria-label={hint[part]} aria-multiline={multi || undefined} lang={lang} spellCheck
      onInput={(e) => { const text = e.currentTarget.innerText.replace(/\u00a0/g, ' ').replace(/\n$/, ''); if (!text) e.currentTarget.textContent = ''; edit((d) => ({ ...d, letter: { ...d.letter, [part]: text } })); }}
      onKeyDown={(e) => { if ((e.key === 'Enter' && !multi) || e.key === 'Escape') { e.preventDefault(); e.currentTarget.blur(); } }} />
  );
};

export function LetterForm() {
  const { doc: { letter, resume, lang }, edit, t } = useEditor();
  const put = (c: Partial<Letter>) => edit((d) => ({ ...d, letter: { ...d.letter, ...c } }));
  const field = (key: keyof Letter, label: string, more = {}) => <Field label={label} value={letter[key]} onChange={(v) => put({ [key]: v })} {...more} />;
  const start = () => put(lang === 'pl' ? {
    city: resume.contact.location, date: new Date().toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }), subject: `Dotyczy: ${resume.contact.jobTitle || '[stanowisko i numer oferty]'}`, greeting: 'Szanowni Państwo,', closing: 'Z poważaniem',
    body: 'aplikuję na stanowisko [nazwa z ogłoszenia], ponieważ [jedno zdanie, co konkretnie łączy Cię z tą pracą].\n\nW [ostatnia firma] [co było robione i z jakim efektem, najlepiej z liczbą]. W ogłoszeniu piszą Państwo o [wymaganie]; robię to od [czas], na przykład [krótki przykład].\n\nChętnie opowiem więcej na rozmowie. Mogę zacząć od [data].',
  } : {
    city: resume.contact.location, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), subject: `Application: ${resume.contact.jobTitle || '[position and reference]'}`, greeting: 'Dear Hiring Manager,', closing: 'Yours faithfully,',
    body: 'I am applying for the position of [title from the advert] because [one sentence on what connects you with this job].\n\nAt [last company] I [what you did and with what result, ideally with a number]. Your advert mentions [requirement]; I have done this since [when], for example [short example].\n\nI would be glad to tell you more in an interview. I can start from [date].',
  });
  return (
    <div className="pad stack">
      <div><h2 className="big">{t('Cover letter', 'List motywacyjny')}</h2><p className="note">{t('Same header, type and colour as your CV.', 'Ten sam nagłówek, krój i kolor co w CV.')}</p></div>
      {!letter.body && <Button icon="wand" kind="primary" size={40} onClick={start}>{t('Start from an outline', 'Zacznij od szkieletu')}</Button>}
      <div className="two">{field('city', t('Town', 'Miejscowość'))}{field('date', t('Date', 'Data'))}</div>
      {field('recipient', t('Recipient', 'Adresat'), { hint: t('A name, if the advert gives one', 'Nazwisko, jeśli podaje je ogłoszenie') })}
      {field('company', t('Company', 'Firma'))}{field('subject', t('Subject', 'Temat'))}{field('greeting', t('Greeting', 'Zwrot powitalny'))}
      <Area label={t('Letter', 'Treść')} rows={14} value={letter.body} onChange={(body) => put({ body })} hint={t('An empty line starts a new paragraph. Replace everything in [brackets].', 'Pusty wiersz zaczyna nowy akapit. Zastąp wszystko, co jest w [nawiasach].')} error={/\[[^\]]+\]/.test(letter.body) ? t('Some [brackets] are still to be filled in.', 'Zostały [nawiasy] do uzupełnienia.') : undefined} />
      {field('closing', t('Closing', 'Zwrot końcowy'))}
    </div>
  );
}
