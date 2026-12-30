/* Draws one CV as markup. The template picks the parts and classes, cv.css the look; the editor passes its own text component. */
import type { ContactKey, Locale, Own, Resume, Section, Settings } from '@/lib/model';
import { BULLETED, contactRows, dateRange, entryHasContent, FONTS, href, inSide, SHAPE, visibleSections } from '@/lib/model';
import { LABELS, levelText, sectionTitle } from '@/lib/labels';
import { infoOf } from '@/lib/templates';
import { Qr } from './Qr';
import { StaticText, type TextComponent } from './text';

const ICONS: Record<ContactKey, string> = {
  email: 'M2 4h12v8.5H2zM2.4 4.4 8 9l5.6-4.6', phone: 'M3 2.5h2.6l1.2 3-1.6 1.2a8 8 0 0 0 4 4l1.3-1.6 3 1.2v2.6a1 1 0 0 1-1 1A10.6 10.6 0 0 1 2 3.5a1 1 0 0 1 1-1z',
  location: 'M8 14.2S3.2 9.8 3.2 6.6a4.8 4.8 0 0 1 9.6 0C12.8 9.8 8 14.2 8 14.2zM8 8.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4z',
  website: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM2 8h12M8 2c2 2 2.4 4 2.4 6S10 12 8 14M8 2C6 4 5.600 6 5.600 8S6 12 8 14', linkedin: 'M2.500 2.500h11v11h-11zM5 7v4M5 4.800v.1M7.800 11V7M7.800 8.800c0-2.200 3.200-2.400 3.200 0V11',
  github: 'M6 13.500c-3 .8-3-1.500-4-1.800M10 14v-2.200c0-.7-.2-1.200-.5-1.500 1.900-.2 3.700-.9 3.700-4 0-.9-.3-1.600-.8-2.200.1-.4.300-1.200-.1-2.100 0 0-.8-.2-2.300.8a8 8 0 0 0-4 0C4.500 1.800 3.700 2 3.700 2c-.4.9-.2 1.700-.1 2.100-.5.600-.8 1.300-.8 2.200 0 3.100 1.800 3.800 3.700 4-.3.300-.5.700-.5 1.300V14',
};
const Icon = ({ name }: { name: ContactKey }) => (
  <svg className="cv-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>
);

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export function sheetClass(s: Settings): string {
  const t = infoOf(s);
  return `cv t-${t.id} l-${t.layout} h-${t.head} k-${s.heading === 'auto' ? t.heading : s.heading} n-${t.entry} b-${s.bullets} g-${s.tags === 'auto' ? t.tags : s.tags} f-${s.format}${s.nameScale !== 1 ? ' s-name' : ''}${s.headScale !== 1 ? ' s-head' : ''}${s.track ? ' s-track' : ''}${s.nameCaps ? ' s-ncaps' : ''}${s.headCaps ? ' s-hcaps' : ''}${s.justify ? ' s-just' : ''}${s.template === 'own' && s.own ? ` ${s.own.orgFirst ? 'o-org' : ''} ${s.own.nameCaps ? 'o-caps' : ''} ${s.own.points ? 'o-points' : ''} ${s.own.contactRow ? 'o-row' : ''} ${s.own.boxFill ? 'o-box' : ''}` : ''}`;
}
const family = (id: Settings['font']) => `'${FONTS[id][0]}', ${FONTS[id][1]}`;
export function onColor(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.32 ? '#15181e' : '#ffffff';
}
const MM = ['sideTop', 'sideLeft', 'sideRight', 'mainTop', 'mainLeft', 'mainRight', 'bandX', 'bandY', 'bandW', 'bandH', 'nameX', 'nameY', 'nameW', 'contactX', 'contactY', 'contactW', 'photoX', 'photoY', 'photoW', 'photoH', 'photoRadius', 'boxX', 'boxY', 'boxW', 'boxH', 'titleGap', 'headGap'] as const;
function ownStyle(o: Own, s: Settings): Record<string, string | number> {
  return {
    ...Object.fromEntries(MM.map((k) => [`--o-${k}`, `${o[k]}mm`])), '--o-side': o.sideFill || s.paper, '--o-sideText': o.sideText, '--o-sideSize': o.sideSize, '--o-spacing': `${o.spacing}em`, '--o-sideSpacing': `${o.sideSpacing}em`, '--o-sideLeading': o.sideLeading, '--o-band': o.bandFill || 'transparent',
    '--o-nameSize': `${o.nameSize}pt`, '--o-nameSpacing': `${o.nameSpacing}em`, '--o-nameWeight': o.nameWeight, '--o-nameColor': o.nameColor, '--o-nameAlign': o.nameAlign, '--o-titleSize': `${o.titleSize}pt`,
    '--o-contact': o.contacts === 'side' ? o.sideText : o.contactColor, '--o-headSize': `${o.headSize}pt`, '--o-headWeight': o.headWeight, '--o-headAlign': o.headAlign,
    '--o-titleColor': o.titleColor, '--o-titleWeight': o.titleWeight, '--o-titleStyle': o.titleItalic ? 'italic' : 'normal', '--o-contactSize': o.contactSize, '--o-box': o.boxFill || 'transparent',
    '--o-dateColor': o.dateColor, '--o-dateStyle': o.dateItalic ? 'italic' : 'normal', '--o-orgColor': o.orgColor, '--o-sideHead': o.sideHeadColor, '--o-contactGap': `${o.contactGap}em`, '--o-icon': o.iconColor, '--o-clause': o.clauseColor, '--o-clauseSize': o.clauseSize, '--o-clauseStyle': o.clauseItalic ? 'italic' : 'normal', '--o-nameFont': family(o.nameFont), ...(o.chipFill ? { '--o-chip': o.chipFill } : {}),
  };
}
export function sheetStyle(s: Settings): React.CSSProperties {
  return {
    '--accent': s.accent, ...(s.mark ? { '--cv-mark': s.mark } : {}), '--on-accent': onColor(s.accent), '--text': s.text, '--paper': s.paper, '--size': `${s.size}pt`, '--leading': s.leading, '--m': `${s.margin}mm`,
    '--gap': s.gap, ...(s.nameScale !== 1 ? { '--ns': s.nameScale } : {}), ...(s.headScale !== 1 ? { '--hs': s.headScale } : {}), ...(s.track ? { '--track': `${s.track}em` } : {}), '--side': `${s.side}%`, '--side-n': s.side / 100, '--font': family(s.font), '--head-font': family(s.headFont),
    ...(s.template === 'own' && s.own ? ownStyle(s.own, s) : {}),
  } as React.CSSProperties;
}

type Props = { resume: Resume; settings: Settings; lang: Locale; T?: TextComponent; edit?: boolean };

export function Sheet({ resume, settings, lang, T = StaticText, edit = false }: Props) {
  const t = infoOf(settings);
  const L = LABELS[lang];
  const { contact, photo } = resume;
  const hint = (en: string, pl: string) => (edit ? (lang === 'pl' ? pl : en) : undefined);
  const single = t.layout === 'single';

  const photoShape = photo.shape === 'auto' ? t.photo.shape : photo.shape;
  let place = photo.place === 'auto' ? t.photo.place : photo.place;
  if (single && place === 'side') place = 'right';
  if (t.head === 'side') place = 'side';
  if (t.head === 'own') place = 'left';
  const hasPhoto = Boolean(photo.src) && !photo.hidden;
  const picture = hasPhoto && (
    <img className={`cv-photo p-${photoShape}`} data-photo="" src={photo.src} alt={`${L.photo}: ${contact.fullName}`} width={350} height={['portrait', 'oval', 'arch'].includes(photoShape) ? 450 : 350}
      style={{ '--ph': photo.size / 100, '--pb': `${photo.border}px` } as React.CSSProperties} />
  );

  const rows = edit ? contactRows(contact) : contactRows(contact);
  const contacts = rows.length > 0 && (
    <ul className="cv-contacts" data-block>
      {rows.map(({ key, value }) => {
        const link = !edit && href(value, key);
        const text = <T path={`c:${key}`} value={value} label={L.fields[key]} />;
        return <li key={key} data-contact={key}>{settings.icons && <Icon name={key} />}{link ? <a href={link}>{text}</a> : text}</li>;
      })}
    </ul>
  );
  const header = (
    <div className={`cv-head${hasPhoto && place !== 'side' ? ` has-photo at-${place}` : ''}`} data-head="">
      {t.head === 'own' && <span className="cv-band" aria-hidden="true" />}
      {place !== 'side' && picture}
      {t.head === 'mono' && !(hasPhoto && place === 'left') && contact.fullName && <span className="cv-mono" aria-hidden="true">{initials(contact.fullName)}</span>}
      <div className="cv-id">
        <T as="p" className="cv-name" path="c:fullName" value={contact.fullName} hint={hint('First and last name', 'Imię i nazwisko')} label={hint('Name', 'Imię i nazwisko')} />
        <T as="p" className="cv-title" path="c:jobTitle" value={contact.jobTitle} hint={hint('Job title', 'Stanowisko')} label={hint('Job title', 'Stanowisko')} />
      </div>
      {t.contacts === 'head' && contacts}
    </div>
  );

  const bullets = (owner: string, text: string) => {
    const list = edit ? (text === '' ? [] : text.split('\n')) : text.split('\n').filter((l) => l.trim());
    return list.length > 0 && (
      <ul className="cv-bullets">
        {list.map((line, i) => <li key={i} data-block data-bullet={i} data-owner={owner}><T path={`b:${owner}:${i}`} value={line} hint={hint('What you did and what came of it', 'Co zrobiono i jaki był efekt')} /></li>)}
      </ul>
    );
  };

  const body = (s: Section) => {
    const shape = SHAPE[s.kind];
    const bulleted = BULLETED.includes(s.kind);
    const entries = s.entries.filter((e) => (!e.hidden && (edit || entryHasContent(e))));
    if (shape === 'text') {
      return bulleted ? bullets(s.id, edit && !s.text ? ' ' : s.text)
        : <div data-block><T as="p" className="cv-text" path={`s:${s.id}:text`} value={s.text} multi hint={hint('Three or four sentences about your trade, your years in it and what you look for.', 'Trzy lub cztery zdania: zawód, staż i to, czego szukasz.')} /></div>;
    }
    if (shape === 'qr') return <div className="cv-qrbox" data-block>{href(s.text) ? <Qr value={href(s.text)} label={`QR: ${s.text}`} /> : <span className="cv-dim">{hint('Add the address in the panel', 'Wpisz adres w panelu')}</span>}</div>;
    if (shape === 'signature') return <div className="cv-sign" data-block>{/^data:image\//.test(s.text) ? <img src={s.text} alt={L.sections.signature} width={300} height={100} /> : <span className="cv-signline" />}<T path={`c:fullName`} value={contact.fullName} /></div>;
    if (shape === 'tags' || shape === 'levels' || shape === 'links') {
      const looks = settings.levels !== 'text';
      return (
        <ul className={shape === 'levels' ? 'cv-langs' : shape === 'links' ? 'cv-links' : 'cv-tags'} data-block>
          {entries.map((e) => {
            const max = shape === 'levels' ? 6 : 5;
            const link = !edit && href(e.link);
            const text = <T path={`e:${e.id}:title`} value={e.title} hint={s.kind === 'skills' ? hint('Skill', 'Umiejętność') : s.kind === 'languages' ? hint('Language', 'Język') : hint('Name', 'Nazwa')} />;
            return (
              <li key={e.id} data-entry={e.id}>
                {link ? <a href={link}>{e.title ? text : e.link}</a> : text}
                {shape === 'links' && e.title && e.link && <span className="cv-dim cv-url">{e.link.replace(/^https?:\/\//, '')}</span>}
                {shape === 'levels' && e.level > 0 && <span className="cv-lev">{levelText(e.level, lang)}</span>}
                {looks && e.level > 0 && <span className={`cv-meter m-${settings.levels}`} aria-hidden="true" style={{ '--v': `${(Math.min(e.level, max) / max) * 100}%` } as React.CSSProperties}>
                  {settings.levels === 'dots' ? Array.from({ length: max }, (_, i) => <i key={i} className={i < e.level ? 'on' : ''} />) : <i />}</span>}
              </li>
            );
          })}
        </ul>
      );
    }
    return entries.map((e) => {
      const date = dateRange(e, L.present, settings.dates, lang);
      const link = !edit && href(e.link);
      return (
        <div key={e.id} className="cv-entry" data-entry={e.id}>
          <div className="cv-eh" data-block data-keep={(bulleted && e.text.trim()) || undefined}>
            {settings.logos && e.org && <span className="cv-logo" aria-hidden="true">{e.org.trim()[0]?.toUpperCase()}</span>}
            <T as="p" className="cv-role" path={`e:${e.id}:title`} value={e.title} hint={s.kind === 'experience' ? hint('Position', 'Stanowisko') : s.kind === 'education' ? hint('Course or degree', 'Kierunek lub tytuł') : hint('Title', 'Nazwa')} />
            {(date || edit) && <p className="cv-date" data-dates={e.id}>{date || hint('Dates', 'Daty')}</p>}
            {(e.org || e.city || e.link || edit) && (
              <p className="cv-org">
                <T path={`e:${e.id}:org`} value={e.org} hint={s.kind === 'experience' ? hint('Company', 'Firma') : s.kind === 'education' ? hint('School', 'Szkoła') : hint('Place', 'Miejsce')} />
                {e.city && <>{e.org && ', '}<T path={`e:${e.id}:city`} value={e.city} /></>}
                {e.link && <>{(e.org || e.city) && ' · '}{link ? <a href={link}>{e.link.replace(/^https?:\/\//, '')}</a> : <T path={`e:${e.id}:link`} value={e.link} />}</>}
              </p>
            )}
          </div>
          {bulleted ? bullets(e.id, e.text) : (e.text || null) && <div data-block className="cv-note"><T as="p" className="cv-text" path={`e:${e.id}:text`} value={e.text} multi /></div>}
        </div>
      );
    });
  };

  const section = (s: Section) => (
    <div key={s.id} className={`cv-sec s-${s.kind}`} data-sec={s.id} data-shape={SHAPE[s.kind]} data-new-page={s.newPage || undefined}>
      <T as="p" className="cv-h" path={`s:${s.id}:title`} value={sectionTitle(s, lang)} />
      <div className="cv-body">{body(s)}</div>
    </div>
  );

  const shown = edit ? resume.sections.filter((s) => !s.hidden) : visibleSections(resume);
  const clause = resume.clause.trim() && <div className="cv-clause" data-block data-clause=""><T as="p" path="clause" value={resume.clause} multi /></div>;
  const side = !single && (
    <div className="cv-side" data-column="1" key="side">
      {place === 'side' && picture && <div className="cv-sidephoto">{picture}</div>}
      {t.head === 'side' && header}
      {t.contacts === 'side' && contacts && <div className="cv-sec" data-contacts="">{(t.head !== 'own' || settings.own?.contactHead) && <p className="cv-h">{t.head === 'own' ? settings.own?.contactHead : L.contact}</p>}<div className="cv-body">{contacts}</div></div>}
      {shown.filter(inSide).map(section)}
    </div>
  );
  const main = (
    <div className="cv-main" data-column="0" key="main">
      {t.head === 'left' && t.contacts === 'side' && header}
      {(single ? shown : shown.filter((s) => !inSide(s))).map(section)}
      {clause}
    </div>
  );
  const topHead = t.head !== 'side' && !(t.head === 'left' && t.contacts === 'side');
  return (
    <div className={sheetClass(settings)} style={sheetStyle(settings)} lang={lang}>
      {topHead && header}
      <div className="cv-cols">{t.layout === 'left' ? [side, main] : [main, side]}</div>
    </div>
  );
}
