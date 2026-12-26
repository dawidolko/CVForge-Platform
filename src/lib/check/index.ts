/* Runs the rules over a CV and groups the findings by area, with what brings the most first.
   top: One finding per rule, the heaviest rule first: a rule broken in many places counts a little more. */
import type { Locale, Resume, Settings } from '../model';
import { BULLETED, lines, plain, SHAPE, visibleSections } from '../model';
import type { Area, Context, Finding, Text } from './types';
import { AREAS } from './types';
import { RULES } from './rules';

export * from './types';
export { RULES } from './rules';

export type CheckInput = { resume: Resume; settings: Settings; lang: Locale; pages?: number; now?: Date; ignored?: string[] };
export type AreaResult = { area: Area; total: number; passed: number; findings: Finding[] };
export type CheckResult = { findings: Finding[]; ignored: Finding[]; areas: AreaResult[]; total: number; passed: number; top: Finding[] };

export function context({ resume, settings, lang, pages = 1, now = new Date() }: CheckInput): Context {
  const sections = visibleSections(resume);
  const jobSection = sections.find((s) => s.kind === 'experience');
  const texts: Text[] = sections.flatMap((s): Text[] => {
    const bulleted = BULLETED.includes(s.kind);
    if (SHAPE[s.kind] === 'text') return bulleted ? s.text.split('\n').flatMap((value, i): Text[] => (value.trim() ? [{ path: `b:${s.id}:${i}`, value, kind: 'bullet' }] : [])) : [{ path: `s:${s.id}:text`, value: s.text, kind: s.kind === 'summary' ? 'summary' : 'note' }];
    if (SHAPE[s.kind] !== 'timeline') return [];
    return s.entries.filter((e) => !e.hidden).flatMap((entry): Text[] => bulleted ? entry.text.split('\n').flatMap((value, i): Text[] => (value.trim() ? [{ path: `b:${entry.id}:${i}`, value, kind: 'bullet', entry }] : [])) : entry.text.trim() ? [{ path: `e:${entry.id}:text`, value: entry.text, kind: 'note', entry }] : []);
  });
  const all = [resume.contact.jobTitle, ...sections.flatMap((s) => [s.text, ...s.entries.filter((e) => !e.hidden).flatMap((e) => [e.title, e.org, e.text])])].map(plain).join('\n');
  return {
    r: resume, s: settings, lang, pages, now: { year: now.getFullYear(), month: now.getMonth() + 1 }, sections, jobSection, jobs: jobSection?.entries.filter((e) => !e.hidden && (e.title || e.org || lines(e.text).length)) ?? [],
    texts, bullets: texts.filter((t) => t.kind === 'bullet'), all, words: all.split(/\s+/).filter(Boolean).length,
  };
}

const WEIGHT = { high: 9, mid: 3, low: 1 };
export function runCheck(input: CheckInput): CheckResult {
  const c = context(input);
  const rules = RULES.filter((r) => !r.only || r.only === input.lang);
  const everything = rules.flatMap((rule) => rule.run(c).map((hit): Finding => ({ ...hit, rule: rule.id, area: rule.area, severity: rule.severity, id: `${rule.id}|${hit.path ?? ''}|${hit.text ?? ''}` })));
  const skip = new Set(input.ignored ?? []);
  const findings = everything.filter((f) => !skip.has(f.id));
  const failing = new Set(findings.map((f) => f.rule));
  const areas = AREAS.map((area): AreaResult => {
    const own = rules.filter((r) => r.area === area);
    return { area, total: own.length, passed: own.filter((r) => !failing.has(r.id)).length, findings: findings.filter((f) => f.area === area).sort((a, b) => WEIGHT[b.severity] - WEIGHT[a.severity]) };
  });
  const top = [...failing].map((id) => findings.filter((f) => f.rule === id)).sort((a, b) => WEIGHT[b[0].severity] + Math.min(b.length, 5) * 0.3 - WEIGHT[a[0].severity] - Math.min(a.length, 5) * 0.3).slice(0, 3).map((l) => l[0]);
  return { findings, ignored: everything.filter((f) => skip.has(f.id)), areas, total: rules.length, passed: rules.length - failing.size, top };
}
