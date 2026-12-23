/* The cover letter: the same header, type and colours as the CV of its owner. */
import type { Letter as LetterData, Locale, Resume, Settings } from '@/lib/model';
import { contactRows, href } from '@/lib/model';
import { LABELS } from '@/lib/labels';
import { sheetClass, sheetStyle } from './Sheet';

export function Letter({ letter, resume, settings, lang }: { letter: LetterData; resume: Resume; settings: Settings; lang: Locale }) {
  const { contact } = resume;
  const to = [letter.recipient, letter.company].filter(Boolean).join('\n');
  return (
    <div className={`${sheetClass(settings)} is-letter`} style={sheetStyle(settings)} lang={lang}>
      <div className="cv-head">
        <div className="cv-id"><p className="cv-name">{contact.fullName}</p><p className="cv-title">{contact.jobTitle}</p></div>
        <ul className="cv-contacts" aria-label={LABELS[lang].contact}>
          {contactRows(contact).map(({ key, value }) => <li key={key}>{href(value, key) ? <a href={href(value, key)}>{value}</a> : value}</li>)}
        </ul>
      </div>
      <div className="cv-letter" data-column="0">
        {(letter.city || letter.date) && <p className="cl-date" data-block>{[letter.city, letter.date].filter(Boolean).join(', ')}</p>}
        {to && <p className="cl-to" data-block>{to}</p>}
        {letter.subject && <p className="cl-subject" data-block>{letter.subject}</p>}
        {letter.greeting && <p data-block>{letter.greeting}</p>}
        {letter.body.split(/\n\s*\n/).filter(Boolean).map((part, i) => <p key={i} className="cl-body" data-block>{part}</p>)}
        <p className="cl-sign" data-block>{[letter.closing, contact.fullName].filter(Boolean).join('\n')}</p>
      </div>
      {resume.clause && <div className="cv-clause" data-block><p>{resume.clause}</p></div>}
    </div>
  );
}
