'use client';
/* The form of the cover letter; it shares name, contact and design with the CV. */
import type { Letter } from '@/lib/model';
import { Area, Button, Field } from '../ui/kit';
import { useEditor } from './context';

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
