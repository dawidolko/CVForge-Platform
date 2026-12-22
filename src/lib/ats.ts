/* The readiness score: twelve named rules, each saying what it counted. */
import type { Locale, Resume, Settings } from './model';
import { descriptionLines } from './model';
import { templateInfo } from './templates';
import { startsWithVerb, hasPlaceholder } from './coach';
import { plainText } from './robot';

export type CheckStatus = 'pass' | 'warn' | 'fail';
export type CheckId =
  | 'contact' | 'jobTitle' | 'summary' | 'dates' | 'bullets' | 'numbers' | 'verbs' | 'skills' | 'layout' | 'length' | 'characters' | 'placeholders';
export type Check = { id: CheckId; status: CheckStatus; values: Record<string, number>; field: string };

export function review(resume: Resume, settings: Settings, lang: Locale): { score: number; checks: Check[] } {
  const checks: Check[] = [];
  const add = (id: CheckId, status: CheckStatus, field: string, values: Record<string, number> = {}) =>
    checks.push({ id, status, field, values });
  const c = resume.contact;
  const bullets = resume.experience.flatMap((e) => descriptionLines(e.description));
  const positions = resume.experience.filter((e) => e.role.trim());
  const text = plainText(resume, settings, lang);

  const filled = [/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim()), !!c.phone.trim(), !!c.location.trim()].filter(Boolean).length;
  add('contact', filled === 3 ? 'pass' : filled === 2 ? 'warn' : 'fail', 'f-contact-email', { filled });
  add('jobTitle', c.jobTitle.trim().length > 2 ? 'pass' : 'fail', 'f-contact-jobTitle');
  const length = resume.summary.trim().length;
  add('summary', length >= 150 && length <= 700 ? 'pass' : length ? 'warn' : 'fail', 'f-summary', { length });
  const undated = positions.filter((e) => !e.from.trim()).length;
  add('dates', !positions.length || undated ? 'fail' : 'pass', 'f-section-experience', { count: undated });
  const described = positions.filter((e) => descriptionLines(e.description).length).length;
  add('bullets', positions.length && described === positions.length ? 'pass' : described ? 'warn' : 'fail', 'f-section-experience', { described, positions: positions.length });
  const quantified = bullets.filter((line) => /\d/.test(line)).length;
  add('numbers', quantified >= 2 ? 'pass' : quantified ? 'warn' : 'fail', 'f-section-experience', { count: quantified });
  const strong = bullets.filter((line) => startsWithVerb(line, lang)).length;
  add('verbs', !bullets.length ? 'fail' : strong / bullets.length >= 0.5 ? 'pass' : 'warn', 'f-section-experience', { strong, total: bullets.length });
  const skills = resume.skills.filter((s) => s.name.trim()).length;
  add('skills', skills >= 5 && skills <= 18 ? 'pass' : skills ? 'warn' : 'fail', 'f-section-skills', { count: skills });
  add('layout', templateInfo(settings.template).safe && !resume.photo ? 'pass' : 'warn', 'f-template');
  const words = text.split(/\s+/).filter(Boolean).length;
  add('length', words >= 150 && words <= 750 ? 'pass' : words > 40 ? 'warn' : 'fail', 'f-summary', { count: words });
  const risky = text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\t]/gu)?.length ?? 0;
  add('characters', risky ? 'warn' : 'pass', 'f-summary', { count: risky });
  add('placeholders', hasPlaceholder(text) ? 'fail' : 'pass', 'f-section-experience');

  const points = checks.reduce((sum, check) => sum + (check.status === 'pass' ? 1 : check.status === 'warn' ? 0.5 : 0), 0);
  // An empty sheet would otherwise score for having nothing wrong in it.
  const score = text.trim() ? Math.round((points / checks.length) * 100) : 0;
  return { score, checks };
}
