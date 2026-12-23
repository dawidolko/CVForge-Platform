/* "What the robot sees": the plain text a parser reads from a sheet, in order, with faults marked. */
import type { Locale, Resume, SectionKey, Settings } from './model';
import { contactRows, dateRange, descriptionLines, sectionHasContent, sectionOrder } from './model';
import { LABELS } from './labels';
import { templateInfo } from './templates';
import { hasPlaceholder, startsWithVerb } from './coach';

export type Fault =
  | 'noName' | 'noTitle' | 'noEmail' | 'badEmail' | 'noPhone' | 'noDates' | 'noVerb' | 'symbols'
  | 'placeholder' | 'columns' | 'photo' | 'levels' | 'decor' | 'emptyOrg';

export type RobotLine = {
  text: string;
  kind: 'name' | 'heading' | 'line' | 'bullet' | 'note';
  /** DOM id of the form field that produces this line. */
  field: string;
  faults: Fault[];
};

export const FAULT_LEVEL: Record<Fault, 'error' | 'warn'> = {
  noName: 'error', noTitle: 'warn', noEmail: 'error', badEmail: 'error', noPhone: 'warn', noDates: 'error',
  noVerb: 'warn', symbols: 'warn', placeholder: 'error', columns: 'warn', photo: 'warn', levels: 'warn',
  decor: 'warn', emptyOrg: 'warn',
};

const SYMBOLS = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\t→★]/u;

export function fieldId(...parts: string[]): string {
  return `f-${parts.join('-')}`;
}

export function robotView(resume: Resume, settings: Settings, lang: Locale): RobotLine[] {
  const out: RobotLine[] = [];
  const labels = LABELS[lang];
  const add = (text: string, kind: RobotLine['kind'], field: string, faults: Fault[] = []) => {
    if (SYMBOLS.test(text)) faults.push('symbols');
    if (hasPlaceholder(text)) faults.push('placeholder');
    if (text || faults.length) out.push({ text, kind, field, faults });
  };
  const { layout } = templateInfo(settings.template);

  if (layout !== 'single') add('', 'note', 'f-template', ['columns']);
  if (settings.template === 'timeline') add('', 'note', 'f-template', ['decor']);
  if (resume.photo) add('', 'note', 'f-photo', ['photo']);

  const c = resume.contact;
  add(c.fullName, 'name', fieldId('contact', 'fullName'), c.fullName.trim() ? [] : ['noName']);
  add(c.jobTitle, 'line', fieldId('contact', 'jobTitle'), c.jobTitle.trim() ? [] : ['noTitle']);
  if (!c.email.trim()) add('', 'line', fieldId('contact', 'email'), ['noEmail']);
  if (!c.phone.trim()) add('', 'line', fieldId('contact', 'phone'), ['noPhone']);
  for (const row of contactRows(resume)) {
    const bad = row.key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.value);
    add(row.value, 'line', fieldId('contact', row.key), bad ? ['badEmail'] : []);
  }

  const bullets = (text: string, field: string, judge: boolean) => {
    for (const line of descriptionLines(text)) {
      add(line, 'bullet', field, judge && !startsWithVerb(line, lang) ? ['noVerb'] : []);
    }
  };

  const section = (key: SectionKey) => {
    if (!sectionHasContent(resume, key)) return;
    const custom = resume.custom.find((s) => `custom:${s.id}` === key);
    const title = custom ? custom.title : labels[key as keyof typeof labels];
    add(title.toUpperCase(), 'heading', custom ? fieldId(custom.id, 'title') : `f-section-${key}`);
    if (custom) return bullets(custom.body, fieldId(custom.id, 'body'), false);
    if (key === 'summary') add(resume.summary.trim(), 'line', 'f-summary');
    if (key === 'experience') {
      for (const e of resume.experience.filter((x) => x.role || x.company || x.description)) {
        add(e.role, 'line', fieldId(e.id, 'role'));
        const dates = dateRange(e.from, e.to, e.current, labels.present);
        add(dates, 'line', fieldId(e.id, 'from'), e.from.trim() ? [] : ['noDates']);
        add(e.company, 'line', fieldId(e.id, 'company'), e.company.trim() ? [] : ['emptyOrg']);
        bullets(e.description, fieldId(e.id, 'description'), true);
      }
    }
    if (key === 'education') {
      for (const e of resume.education.filter((x) => x.course || x.school)) {
        add(e.course, 'line', fieldId(e.id, 'course'));
        add(dateRange(e.from, e.to, false, labels.present), 'line', fieldId(e.id, 'from'));
        add(e.school, 'line', fieldId(e.id, 'school'));
        add(e.description, 'line', fieldId(e.id, 'description'));
      }
    }
    if (key === 'projects') {
      for (const e of resume.projects.filter((x) => x.name || x.description)) {
        add([e.name, e.link].filter(Boolean).join(' '), 'line', fieldId(e.id, 'name'));
        bullets(e.description, fieldId(e.id, 'description'), false);
      }
    }
    if (key === 'skills') {
      const skills = resume.skills.filter((s) => s.name.trim());
      add(skills.map((s) => s.name).join(', '), 'line', fieldId(skills[0].id, 'name'), settings.showSkillLevels ? ['levels'] : []);
    }
    if (key === 'languages') {
      for (const e of resume.languages.filter((x) => x.name.trim())) add(`${e.name} ${e.level}`.trim(), 'line', fieldId(e.id, 'name'));
    }
  };

  const visible = sectionOrder(resume, settings).filter((key) => !settings.hidden.includes(key));
  const aside = (key: SectionKey) => key === 'skills' || key === 'languages';
  const ordered =
    layout === 'single' ? visible
    : layout === 'aside-left' ? [...visible.filter(aside), ...visible.filter((k) => !aside(k))]
    : [...visible.filter((k) => !aside(k)), ...visible.filter(aside)];
  ordered.forEach(section);
  if (resume.clause.trim()) add(resume.clause.trim(), 'line', 'f-clause');
  return out;
}

export function plainText(resume: Resume, settings: Settings, lang: Locale): string {
  return robotView(resume, settings, lang)
    .filter((line) => line.text)
    .map((line) => (line.kind === 'heading' ? `\n${line.text}` : line.kind === 'bullet' ? `- ${line.text}` : line.text))
    .join('\n')
    .trim();
}
