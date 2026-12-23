/* Draws one CV as A4 markup; the template decides the classes and columns, cv.css the look. */
import type { Locale, Resume, SectionKey, Settings } from '@/lib/model';
import { contactRows, dateRange, descriptionLines, sectionHasContent, sectionOrder } from '@/lib/model';
import { LABELS } from '@/lib/labels';
import { templateInfo } from '@/lib/templates';

const ASIDE: SectionKey[] = ['skills', 'languages'];

export function sheetClass(settings: Settings): string {
  return `cv cv-t-${settings.template} cv-f-${settings.fontPair} cv-d-${settings.density}`;
}

export function sheetStyle(settings: Settings): React.CSSProperties {
  return { '--cv-accent': settings.accent, '--cv-scale': settings.fontScale } as React.CSSProperties;
}

export function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export function CvHeader({ resume, settings, lang, withContacts }: { resume: Resume; settings: Settings; lang: Locale; withContacts: boolean }) {
  const contacts = contactRows(resume);
  return (
    <div className="cv-header">
      {settings.template === 'monogram' && resume.contact.fullName && (
        <span className="cv-mono" aria-hidden="true">{initials(resume.contact.fullName)}</span>
      )}
      <div className="cv-id">
        <p className="cv-name">{resume.contact.fullName}</p>
        {resume.contact.jobTitle && <p className="cv-title">{resume.contact.jobTitle}</p>}
        {withContacts && contacts.length > 0 && (
          <ul className="cv-contacts">
            {contacts.map((row) => (
              <li key={row.key}>{row.value}</li>
            ))}
          </ul>
        )}
      </div>
      {resume.photo && (
        <img className="cv-photo" src={resume.photo} alt={LABELS[lang].photo} width={400} height={400} />
      )}
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <div className="cv-sec" data-section={id}>
      <p className="cv-h">{title}</p>
      <div className="cv-body">{children}</div>
    </div>
  );
}

function renderSection(key: SectionKey, resume: Resume, settings: Settings, lang: Locale) {
  if (!sectionHasContent(resume, key)) return null;
  const labels = LABELS[lang];
  const bullets = (text: string) => {
    const lines = descriptionLines(text);
    return lines.length > 0 ? (
      <ul className="cv-bullets">
        {lines.map((line, i) => (
          <li key={i} data-block>{line}</li>
        ))}
      </ul>
    ) : null;
  };

  switch (key) {
    case 'summary':
      return (
        <Section key={key} id={key} title={labels.summary}>
          <p className="cv-summary" data-block>{resume.summary}</p>
        </Section>
      );
    case 'experience':
      return (
        <Section key={key} id={key} title={labels.experience}>
          {resume.experience.filter((e) => e.role || e.company || e.description).map((e) => (
            <div key={e.id} className="cv-entry">
              <div data-block data-keep={descriptionLines(e.description).length > 0 || undefined}>
                <div className="cv-row">
                  <p className="cv-role">{e.role}</p>
                  <p className="cv-date">{dateRange(e.from, e.to, e.current, labels.present)}</p>
                </div>
                {e.company && <p className="cv-org">{e.company}</p>}
              </div>
              {bullets(e.description)}
            </div>
          ))}
        </Section>
      );
    case 'education':
      return (
        <Section key={key} id={key} title={labels.education}>
          {resume.education.filter((e) => e.course || e.school).map((e) => (
            <div key={e.id} className="cv-entry" data-block>
              <div className="cv-row">
                <p className="cv-role">{e.course}</p>
                <p className="cv-date">{dateRange(e.from, e.to, false, labels.present)}</p>
              </div>
              {e.school && <p className="cv-org">{e.school}</p>}
              {e.description && <p className="cv-note">{e.description}</p>}
            </div>
          ))}
        </Section>
      );
    case 'projects':
      return (
        <Section key={key} id={key} title={labels.projects}>
          {resume.projects.filter((e) => e.name || e.description).map((e) => (
            <div key={e.id} className="cv-entry">
              <p className="cv-role" data-block data-keep={descriptionLines(e.description).length > 0 || undefined}>
                {e.name} {e.link && <span className="cv-link">{e.link}</span>}
              </p>
              {bullets(e.description)}
            </div>
          ))}
        </Section>
      );
    case 'skills':
      return (
        <Section key={key} id={key} title={labels.skills}>
          <ul className={`cv-skills${settings.showSkillLevels ? ' cv-skills-levels' : ''}`} data-block>
            {resume.skills.filter((e) => e.name.trim()).map((e) => (
              <li key={e.id}>
                <span>{e.name}</span>
                {settings.showSkillLevels && (
                  <span className="cv-level" aria-label={`${e.level}/5`}>
                    {[1, 2, 3, 4, 5].map((step) => (
                      <i key={step} data-on={step <= e.level || undefined} />
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      );
    case 'languages':
      return (
        <Section key={key} id={key} title={labels.languages}>
          <ul className="cv-languages" data-block>
            {resume.languages.filter((e) => e.name.trim()).map((e) => (
              <li key={e.id}>
                <span>{e.name}</span> <span className="cv-date">{e.level}</span>
              </li>
            ))}
          </ul>
        </Section>
      );
    default: {
      const section = resume.custom.find((c) => `custom:${c.id}` === key)!;
      return (
        <Section key={key} id={key} title={section.title}>
          {bullets(section.body)}
        </Section>
      );
    }
  }
}

export function Sheet({ resume, settings, lang }: { resume: Resume; settings: Settings; lang: Locale }) {
  const { layout } = templateInfo(settings.template);
  const keys = sectionOrder(resume, settings).filter((key) => !settings.hidden.includes(key));
  const clause = resume.clause.trim() && <p className="cv-clause" data-block>{resume.clause}</p>;

  if (layout === 'single') {
    return (
      <div className={sheetClass(settings)} style={sheetStyle(settings)} lang={lang}>
        <CvHeader resume={resume} settings={settings} lang={lang} withContacts />
        <div className="cv-main" data-column="0">
          {keys.map((key) => renderSection(key, resume, settings, lang))}
          {clause}
        </div>
      </div>
    );
  }

  const contacts = contactRows(resume);
  const nameInAside = settings.template === 'sidebar';
  const aside = (
    <div className="cv-aside" data-column="1" key="aside">
      {nameInAside && <CvHeader resume={resume} settings={settings} lang={lang} withContacts={false} />}
      {contacts.length > 0 && (
        <Section id="contact" title={LABELS[lang].contact}>
          <ul className="cv-contacts" data-block>
            {contacts.map((row) => (
              <li key={row.key}>{row.value}</li>
            ))}
          </ul>
        </Section>
      )}
      {keys.filter((k) => ASIDE.includes(k)).map((key) => renderSection(key, resume, settings, lang))}
    </div>
  );
  const main = (
    <div className="cv-main" data-column="0" key="main">
      {keys.filter((k) => !ASIDE.includes(k)).map((key) => renderSection(key, resume, settings, lang))}
      {clause}
    </div>
  );

  return (
    <div className={sheetClass(settings)} style={sheetStyle(settings)} lang={lang}>
      {!nameInAside && <CvHeader resume={resume} settings={settings} lang={lang} withContacts={false} />}
      <div className="cv-columns">{layout === 'aside-left' ? [aside, main] : [main, aside]}</div>
    </div>
  );
}
