/* The cover letter: same header, fonts and accent as the CV it belongs to. */
import type { Letter as LetterData, Locale, Resume, Settings } from '@/lib/model';
import { LABELS } from '@/lib/labels';
import { CvHeader, sheetClass, sheetStyle } from './Sheet';

export function Letter({ resume, settings, letter, lang }: { resume: Resume; settings: Settings; letter: LetterData; lang: Locale }) {
  const place = [letter.city, letter.date].filter((v) => v.trim()).join(', ');
  return (
    <div className={sheetClass(settings)} style={sheetStyle(settings)} lang={lang}>
      <CvHeader resume={resume} settings={settings} lang={lang} withContacts />
      <div className="cv-letter">
        <div className="cv-letter-meta">
          <p data-block>
            {letter.recipient}
            {letter.recipient && letter.company && <br />}
            {letter.company}
          </p>
          <p>{place}</p>
        </div>
        {letter.subject && <p data-block><strong>{LABELS[lang].subject}: {letter.subject}</strong></p>}
        {letter.greeting && <p data-block>{letter.greeting}</p>}
        <div className="cv-letter-body">
          {letter.body.split(/\n+/).filter(Boolean).map((paragraph, i) => (
            <p key={i} data-block>{paragraph}</p>
          ))}
        </div>
        {letter.closing && (
          <p className="cv-letter-sign" data-block>
            {letter.closing}
            <br />
            <strong>{resume.contact.fullName}</strong>
          </p>
        )}
      </div>
      {resume.clause.trim() && <p className="cv-clause" data-block>{resume.clause}</p>}
    </div>
  );
}
