/* The cover letter: the same header, type and colours as the CV of its owner. The editor passes a component that makes each part editable. */
import type { Letter as LetterData, Locale, Resume, Settings } from '@/lib/model';
import { contactRows, href } from '@/lib/model';
import { LABELS } from '@/lib/labels';
import { sheetClass, sheetStyle } from './Sheet';

export type LetterPart = React.ComponentType<{ part: keyof LetterData; value: string; className?: string; multi?: boolean }>;

export function Letter({ letter, resume, settings, lang, T }: { letter: LetterData; resume: Resume; settings: Settings; lang: Locale; T?: LetterPart }) {
  const { contact } = resume;
  const part = (key: keyof LetterData, className = '', multi = false) => (T ? <T part={key} value={letter[key]} className={className} multi={multi} /> : letter[key] ? <p className={className} data-block>{letter[key]}</p> : null);
  return (
    <div className={`${sheetClass(settings)} is-letter`} style={sheetStyle(settings)} lang={lang}>
      <div className="cv-head">
        <div className="cv-id"><p className="cv-name">{contact.fullName}</p><p className="cv-title">{contact.jobTitle}</p></div>
        <ul className="cv-contacts" aria-label={LABELS[lang].contact}>
          {contactRows(contact).map(({ key, value }) => <li key={key}>{href(value, key) ? <a href={href(value, key)}>{value}</a> : value}</li>)}
        </ul>
      </div>
      <div className="cv-letter" data-column="0">
        {T ? <div className="cl-date">{part('city')}<span>, </span>{part('date')}</div> : (letter.city || letter.date) && <p className="cl-date" data-block>{[letter.city, letter.date].filter(Boolean).join(', ')}</p>}
        {(T || letter.recipient || letter.company) && <div className="cl-to" data-block={T ? undefined : ''}>{part('recipient')}{part('company')}</div>}
        {part('subject', 'cl-subject')}
        {part('greeting')}
        {T ? part('body', 'cl-body', true) : letter.body.split(/\n\s*\n/).filter(Boolean).map((text, i) => <p key={i} className="cl-body" data-block>{text}</p>)}
        <div className="cl-sign" data-block>{part('closing')}<p>{contact.fullName}</p></div>
      </div>
      {resume.clause && <div className="cv-clause" data-block><p>{resume.clause}</p></div>}
    </div>
  );
}
