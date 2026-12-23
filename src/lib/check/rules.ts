/* The rules of the CV check. Each is a plain function over the CV; nothing is sent anywhere and nothing is scored in secret. */
import type { Entry, Locale, Settings } from '../model';
import { CONTACT_KEYS, href, lines, parseDate, SHAPE } from '../model';
import { mapEntry, mapSection, setPath } from '../ops';
import { startsWithVerb } from '../coach';
import { isSafe, templateInfo } from '../templates';
import type { Context, Hit, Rule, Text } from './types';

const months = (d: { year: number; month: number }) => d.year * 12 + (d.month || 1);
const inText = (c: Context, re: RegExp, on: (t: Text) => boolean = () => true): Hit[] => c.texts.filter(on).flatMap((t) => { const m = t.value.match(re); return m ? [{ path: t.path, text: (m[1] ?? m[0]).trim() }] : []; });
/** Offers the corrected wording of every text a replacement changes. */
const rewrite = (c: Context, re: RegExp, to: string | ((m: string, ...g: string[]) => string), on: (t: Text) => boolean = () => true): Hit[] =>
  c.texts.filter(on).flatMap((t) => {
    const after = t.value.replace(re, to as string);
    const hit = t.value.match(new RegExp(re.source, re.flags.replace('g', '')));
    return after === t.value ? [] : [{ path: t.path, text: hit?.[0].trim(), fix: { after, resume: (r) => setPath(r, t.path, after) } }];
  });
const B = (words: string) => new RegExp(`(?<![\\p{L}\\d])(${words})(?![\\p{L}\\d])`, 'iu');
const span = (e: Entry, now: Context['now']) => { const from = parseDate(e.from); const to = e.current ? now : parseDate(e.to); return from && to ? { from: months(from), to: to.month ? months(to) : to.year * 12 + 12, exact: from.month > 0 && (e.current || to.month > 0) } : null; };
const field = (e: Entry, name: string) => `e:${e.id}:${name}`;
const contrast = (a: string, b: string) => { const l = (h: string) => { const [r, g, z] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * z; }; const [x, y] = [l(a), l(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const CLICHE: Record<Locale, RegExp> = {
  en: B('hard[- ]working|team player|results?[- ]driven|results?[- ]oriented|detail[- ]oriented|think outside the box|go-getter|self-starter|self-motivated|dynamic|synergy|guru|ninja|rockstar|fast learner|good communicator|excellent communication skills|proven track record|passionate about'),
  pl: B('pracowit\\p{L}*|komunikatywn\\p{L}*|kreatywn\\p{L}*|odporn\\p{L}* na stres|praca pod presją czasu|umiejętność pracy w (?:grupie|zespole)|zorientowan\\p{L}* na (?:cel\\p{L}*|sukces\\p{L}*|wynik\\p{L}*)|dynamiczn\\p{L}*|ambitn\\p{L}*|zmotywowan\\p{L}*|szybko się uczę|dobra organizacja pracy|pasjonat\\p{L}*|otwart\\p{L}* na nowe wyzwania|punktualn\\p{L}*'),
};
const WEAK: Record<Locale, RegExp> = {
  en: B('responsible for|duties included|tasked with|worked on|helped with|involved in|participated in|assisted with|in charge of|various|several tasks|etc\\.?'),
  pl: B('odpowiedzialn\\p{L}* za|do moich obowiązków należał\\p{L}*|zakres obowiązków|zajmował\\p{L}* się|brał\\p{L}* udział w|uczestnictwo w|pomoc przy|pomagał\\p{L}* przy|różne|różnych|itp\\.?|itd\\.?|i inne'),
};
const TYPOS: Record<Locale, [string, string][]> = {
  en: [['managment', 'management'], ['recieved', 'received'], ['recieve', 'receive'], ['seperate', 'separate'], ['sucessful', 'successful'], ['successfull', 'successful'], ['experiance', 'experience'], ['responsable', 'responsible'], ['acheived', 'achieved'], ['achived', 'achieved'], ['adress', 'address'], ['comunication', 'communication'], ['comittee', 'committee'], ['definately', 'definitely'], ['developement', 'development'], ['enviroment', 'environment'], ['liason', 'liaison'], ['maintainance', 'maintenance'], ['occured', 'occurred'], ['proffesional', 'professional'], ['refered', 'referred'], ['untill', 'until'], ['knowlege', 'knowledge'], ['calender', 'calendar'], ['buisness', 'business'], ['implimented', 'implemented'], ['independant', 'independent']],
  pl: [['z pod', 'spod'], ['wogóle', 'w ogóle'], ['napewno', 'na pewno'], ['conajmniej', 'co najmniej'], ['narazie', 'na razie'], ['wziąść', 'wziąć'], ['poprostu', 'po prostu'], ['doświadczene', 'doświadczenie'], ['doswiadczenie', 'doświadczenie'], ['umiejetności', 'umiejętności'], ['umiejętnosci', 'umiejętności'], ['umiejetnosci', 'umiejętności'], ['obsluga', 'obsługa'], ['jezyk', 'język'], ['spowrotem', 'z powrotem'], ['naprzykład', 'na przykład'], ['na codzień', 'na co dzień'], ['pożądek', 'porządek'], ['sprzedarz', 'sprzedaż'], ['organizacij', 'organizacji'], ['zarzadzanie', 'zarządzanie'], ['wspólpraca', 'współpraca'], ['wspołpraca', 'współpraca'], ['kordynacja', 'koordynacja'], ['kordynowałem', 'koordynowałem'], ['kordynowałam', 'koordynowałam'], ['w skutek', 'wskutek'], ['po za', 'poza'], ['z nad', 'znad']],
};
const BRANDS: [string, string][] = [['Javascript', 'JavaScript'], ['javascript', 'JavaScript'], ['Typescript', 'TypeScript'], ['typescript', 'TypeScript'], ['Github', 'GitHub'], ['github', 'GitHub'], ['Linkedin', 'LinkedIn'], ['linkedin', 'LinkedIn'], ['Wordpress', 'WordPress'], ['wordpress', 'WordPress'], ['Photoshop CC', 'Photoshop'], ['Powerpoint', 'PowerPoint'], ['powerpoint', 'PowerPoint'], ['Mysql', 'MySQL'], ['MySql', 'MySQL'], ['Postgresql', 'PostgreSQL'], ['Iphone', 'iPhone'], ['Autocad', 'AutoCAD'], ['Ms Office', 'MS Office'], ['Youtube', 'YouTube'], ['Nodejs', 'Node.js']];
const HEAD = /profil|summary|about|experience|employment|work|career|education|skills?|language|project|certif|course|training|award|publication|volunteer|reference|interest|hobb|licen|link|portfolio|signature|additional|information|keywords|podsumowanie|o mnie|doświadczenie|zatrudnieni|praca|kariera|wykształcenie|edukacja|umiejętno|kompetencj|język|projekt|certyfikat|kurs|szkoleni|nagrod|publikacj|wolontariat|referencj|zainteresowani|prawo jazdy|uprawnieni|dodatkow|informacj|podpis|słowa|osiągnięci|achievement|technolog|badania|research|grant|konferencj|conference|narzędzi|tools|software/i;
const STOPWORDS = /^(the|and|for|with|from|that|this|into|their|about|over|oraz|przez|jako|jest|które|który|która|dla|przy|jego|także|także|więcej|roku|latach|than|years|a day|per|each)$/i;

const R: Rule[] = [];
const rule = (id: string, area: Rule['area'], severity: Rule['severity'], run: Rule['run'], only?: Locale) => R.push({ id, area, severity, run, only });
const once = (bad: unknown, hit: Hit = {}): Hit[] => (bad ? [hit] : []);

/* Reading by machines */
rule('columns', 'machine', 'mid', (c) => once(!isSafe(templateInfo(c.s.template)), { fix: { settings: { template: 'classic' } } }));
rule('name', 'machine', 'high', (c) => once(!c.r.contact.fullName.trim(), { path: 'c:fullName' }));
rule('email', 'machine', 'high', (c) => once(!c.r.contact.email.trim(), { path: 'c:email' }));
rule('email-shape', 'machine', 'high', (c) => { const v = c.r.contact.email.trim(); return once(v && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v), { path: 'c:email', text: v }); });
rule('phone', 'machine', 'high', (c) => once(!c.r.contact.phone.trim(), { path: 'c:phone' }));
rule('phone-shape', 'machine', 'mid', (c) => { const v = c.r.contact.phone.trim(); const n = v.replace(/\D/g, '').length; return once(v && (n < 9 || n > 15), { path: 'c:phone', text: v }); });
rule('symbols', 'machine', 'mid', (c) => rewrite(c, /\s*[\p{Extended_Pictographic}★☆●■◆►➤✓✔➜✦☎✉]+️?\s*/gu, ' ').map((h) => ({ ...h, fix: { after: h.fix!.after!.trim(), resume: (r) => setPath(r, h.path!, h.fix!.after!.trim()) } })));
rule('headings', 'machine', 'mid', (c) => c.sections.filter((s) => s.title.trim() && !HEAD.test(s.title) && !['list', 'text', 'tags', 'timeline', 'qr'].includes(s.kind)).map((s) => ({ path: `s:${s.id}:title`, text: s.title, fix: { resume: (r) => mapSection(r, s.id, (x) => ({ ...x, title: '' })) } })));
rule('spaced', 'machine', 'mid', (c) => [['c:fullName', c.r.contact.fullName], ['c:jobTitle', c.r.contact.jobTitle], ...c.sections.map((s) => [`s:${s.id}:title`, s.title])].filter(([, v]) => /(?:^|\s)\p{L}(?: \p{L}){3,}(?:\s|$)/u.test(v)).map(([path, v]) => ({ path, text: v, fix: { after: v.replace(/(?<=\b\p{L}) (?=\p{L}\b)/gu, ''), resume: (r) => setPath(r, path, v.replace(/(?<=(?:^|\s)\p{L}(?: \p{L})*) (?=\p{L}(?:\s|$))/gu, '')) } })));
rule('levels', 'machine', 'low', (c) => once(c.s.levels !== 'text' && c.sections.some((s) => s.kind === 'skills' && s.entries.some((e) => e.level > 0)), { fix: { settings: { levels: 'text' } } }));
rule('bad-link', 'machine', 'mid', (c) => (['website', 'linkedin', 'github'] as const).filter((k) => c.r.contact[k].trim() && !href(c.r.contact[k], k)).map((k) => ({ path: `c:${k}`, text: c.r.contact[k] })));

/* Completeness */
rule('title', 'complete', 'high', (c) => once(!c.r.contact.jobTitle.trim(), { path: 'c:jobTitle' }));
const summary = (c: Context) => c.texts.filter((t) => t.kind === 'summary');
rule('no-summary', 'complete', 'mid', (c) => once(!summary(c).some((t) => t.value.trim())));
rule('short-summary', 'complete', 'mid', (c) => summary(c).filter((t) => t.value.trim() && t.value.length < 150).map((t) => ({ path: t.path, note: String(t.value.length) })));
rule('long-summary', 'complete', 'mid', (c) => summary(c).filter((t) => t.value.length > 800).map((t) => ({ path: t.path, note: String(t.value.length) })));
rule('no-experience', 'complete', 'mid', (c) => once(!c.jobs.length && !c.sections.some((s) => ['projects', 'volunteering', 'timeline'].includes(s.kind))));
rule('no-education', 'complete', 'mid', (c) => once(!c.sections.some((s) => s.kind === 'education')));
const skills = (c: Context) => c.sections.filter((s) => s.kind === 'skills').flatMap((s) => s.entries.filter((e) => !e.hidden && e.title.trim()));
rule('few-skills', 'complete', 'mid', (c) => once(skills(c).length < 5, { note: String(skills(c).length) }));
rule('many-skills', 'complete', 'low', (c) => once(skills(c).length > 20, { note: String(skills(c).length) }));
rule('double-skill', 'complete', 'low', (c) => { const seen = new Set<string>(); return skills(c).filter((e) => { const k = e.title.trim().toLowerCase(); if (seen.has(k)) return true; seen.add(k); return false; }).map((e) => ({ path: field(e, 'title'), text: e.title, fix: { resume: (r) => ({ ...r, sections: r.sections.map((s) => ({ ...s, entries: s.entries.filter((x) => x.id !== e.id) })) }) } })); });
rule('no-languages', 'complete', 'low', (c) => once(!c.sections.some((s) => s.kind === 'languages')));
rule('language-level', 'complete', 'low', (c) => c.sections.filter((s) => s.kind === 'languages').flatMap((s) => s.entries.filter((e) => e.title.trim() && !e.level && !e.hidden)).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('town', 'complete', 'low', (c) => once(!c.r.contact.location.trim(), { path: 'c:location' }));
rule('placeholder', 'complete', 'high', (c) => [...inText(c, /\[[^\]\n]{1,40}\](?!\()|lorem ipsum|\bxxx+\b/i), ...CONTACT_KEYS.filter((k) => /example\.(com|org)|123 ?456 ?789|600 000 \d{3}/.test(c.r.contact[k])).map((k) => ({ path: `c:${k}`, text: c.r.contact[k] }))]);
rule('empty-entry', 'complete', 'mid', (c) => c.r.sections.filter((s) => !s.hidden && SHAPE[s.kind] === 'timeline').flatMap((s) => s.entries.filter((e) => !e.title.trim() && !e.org.trim() && !e.text.trim())).map((e) => ({ path: field(e, 'title'), fix: { resume: (r) => ({ ...r, sections: r.sections.map((s) => ({ ...s, entries: s.entries.filter((x) => x.id !== e.id) })) }) } })));
rule('no-clause', 'complete', 'low', (c) => once(!c.r.clause.trim()), 'pl');
rule('foreign-clause', 'complete', 'mid', (c) => { const v = c.r.clause; const wrong = c.lang === 'pl' ? /\b(hereby|consent|personal data)\b/i.test(v) : /wyrażam zgodę|danych osobowych/i.test(v); return once(wrong, { path: 'clause', fix: { resume: (r) => ({ ...r, clause: '' }) } }); });

/* Experience */
rule('no-dates', 'experience', 'high', (c) => c.jobs.filter((e) => !e.from.trim()).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('bad-date', 'experience', 'mid', (c) => c.jobs.filter((e) => (e.from.trim() && !parseDate(e.from)) || (!e.current && e.to.trim() && !parseDate(e.to))).map((e) => ({ path: field(e, 'title'), note: `${e.from} – ${e.to}` })));
rule('no-end', 'experience', 'mid', (c) => c.jobs.filter((e) => e.from.trim() && !e.current && !e.to.trim()).map((e) => ({ path: field(e, 'title'), text: e.title, fix: { resume: (r) => mapEntry(r, e.id, (x) => ({ ...x, current: true })) } })));
rule('reversed', 'experience', 'high', (c) => c.jobs.filter((e) => { const s = span(e, c.now); return s && s.to < s.from; }).map((e) => ({ path: field(e, 'title'), note: `${e.from} – ${e.to}`, fix: { after: `${e.to} – ${e.from}`, resume: (r) => mapEntry(r, e.id, (x) => ({ ...x, from: x.to, to: x.from })) } })));
rule('future', 'experience', 'mid', (c) => c.jobs.filter((e) => [e.from, e.current ? '' : e.to].some((d) => { const p = parseDate(d); return p && (p.month ? months(p) > months(c.now) : p.year > c.now.year); })).map((e) => ({ path: field(e, 'title'), note: `${e.from} – ${e.to}` })));
const spans = (c: Context) => c.jobs.map((e) => ({ e, s: span(e, c.now) })).filter((x): x is { e: Entry; s: NonNullable<ReturnType<typeof span>> } => !!x.s && x.s.to >= x.s.from).sort((a, b) => b.s.from - a.s.from);
rule('gap', 'experience', 'mid', (c) => { const all = spans(c); return all.flatMap(({ e, s }, i) => { const before = Math.max(0, ...all.slice(i + 1).map((x) => x.s.to)); const n = s.from - before - 1; return before && n > 6 ? [{ path: field(e, 'title'), note: String(n) }] : []; }); });
rule('overlap', 'experience', 'low', (c) => { const all = spans(c).filter((x) => x.s.exact); return all.flatMap(({ e, s }, i) => (all.slice(i + 1).some((x) => x.s.to > s.from + 1) ? [{ path: field(e, 'title'), text: e.title }] : [])); });
rule('order', 'experience', 'mid', (c) => {
  const key = (e: Entry) => { const s = span(e, c.now); return s ? (e.current ? 1e6 : s.to) * 1e4 + s.from : 0; };
  const known = c.jobs.filter((e) => key(e));
  return once(c.jobSection && known.some((e, i) => i > 0 && key(e) > key(known[i - 1])), { path: c.jobSection && `s:${c.jobSection.id}:title`, fix: { resume: (r) => mapSection(r, c.jobSection!.id, (s) => ({ ...s, entries: [...s.entries].sort((a, b) => key(b) - key(a)) })) } });
});
rule('no-bullets', 'experience', 'mid', (c) => c.jobs.filter((e) => !lines(e.text).length).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('one-bullet', 'experience', 'low', (c) => c.jobs.slice(0, 2).filter((e) => lines(e.text).length === 1).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('many-bullets', 'experience', 'low', (c) => c.jobs.filter((e) => lines(e.text).length > 7).map((e) => ({ path: field(e, 'title'), note: String(lines(e.text).length) })));
const jobBullets = (c: Context) => c.bullets.filter((b) => b.entry && c.jobs.includes(b.entry));
rule('long-bullet', 'experience', 'mid', (c) => jobBullets(c).filter((b) => b.value.length > 200).map((b) => ({ path: b.path, note: String(b.value.length) })));
rule('short-bullet', 'experience', 'low', (c) => jobBullets(c).filter((b) => b.value.trim() && b.value.trim().length < 25).map((b) => ({ path: b.path, text: b.value.trim() })));
rule('no-verb', 'experience', 'mid', (c) => jobBullets(c).filter((b) => b.value.trim() && !startsWithVerb(b.value.replace(/\*/g, ''), c.lang)).map((b) => ({ path: b.path, text: b.value.trim().split(/\s+/)[0] })));
rule('no-number', 'experience', 'mid', (c) => c.jobs.filter((e) => lines(e.text).length > 0 && !/\d/.test(e.text)).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('tense', 'experience', 'low', (c) => c.jobs.filter((e) => {
  const first = lines(e.text).map((l) => l.replace(/\*/g, '').split(/\s+/)[0].toLowerCase());
  const past = first.filter((w) => (c.lang === 'pl' ? /(łem|łam)$/.test(w) : /ed$|^(led|built|ran|won|wrote|cut|grew|made|drove|kept|taught|sold|held)$/.test(w))).length;
  const present = first.filter((w) => (c.lang === 'pl' ? /(ę|am|em)$/.test(w) && !/(łem|łam)$/.test(w) : /^(manage|lead|build|run|write|make|drive|keep|teach|sell|hold|develop|support|design|create|plan|maintain|coordinate|handle|prepare|provide|train|serve)s?$/.test(w))).length;
  // Results of a present job are rightly in the past tense; a past job in the present tense is the slip.
  return !e.current && e.to.trim() !== '' && present > 0 && present + past > 0;
}).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('no-company', 'experience', 'mid', (c) => c.jobs.filter((e) => e.title.trim() && !e.org.trim()).map((e) => ({ path: field(e, 'title'), text: e.title })));
rule('no-role', 'experience', 'mid', (c) => c.jobs.filter((e) => !e.title.trim() && e.org.trim()).map((e) => ({ path: field(e, 'org'), text: e.org })));
rule('date-style', 'experience', 'low', (c) => { const style = (d: string) => d.trim().toLowerCase().replace(/\p{L}+/gu, 'a').replace(/\d/g, '9').replace(/^9([./])/, '99$1'); const all = new Set(c.jobs.flatMap((e) => [e.from, e.current ? '' : e.to]).filter((d) => parseDate(d)).map(style)); return once(c.s.dates === 'typed' && all.size > 1, { note: String(all.size), fix: { settings: { dates: 'MM.YYYY' } } }); });
rule('same-start', 'experience', 'low', (c) => { const count = new Map<string, Text[]>(); jobBullets(c).forEach((b) => { const w = b.value.trim().split(/\s+/)[0].toLowerCase(); if (w.length > 2) count.set(w, [...(count.get(w) ?? []), b]); }); return [...count.values()].filter((l) => l.length > 2).map((l) => ({ path: l[2].path, text: l[2].value.trim().split(/\s+/)[0], note: String(l.length) })); });

/* Language */
rule('cliche', 'language', 'mid', (c) => [...inText(c, CLICHE[c.lang]), ...skills(c).filter((e) => CLICHE[c.lang].test(e.title)).map((e) => ({ path: field(e, 'title'), text: e.title }))]);
rule('weak', 'language', 'mid', (c) => inText(c, WEAK[c.lang]));
rule('passive', 'language', 'low', (c) => inText(c, c.lang === 'pl' ? /(?<!\p{L})((?:został|została|zostały|zostało|były|była|był) \p{L}+(?:ny|na|ne|ty|ta|te|ni))(?!\p{L})/iu : /\b((?:was|were|been|is|are) \w+ed(?: by)?)\b/i, (t) => t.kind !== 'note'));
rule('first-person', 'language', 'low', (c) => inText(c, c.lang === 'pl' ? B('ja|mój|moje|moim|moich|mnie|mną') : /(?<![\p{L}'])(I|my|me|myself)(?![\p{L}])/u, (t) => t.kind === 'bullet'));
rule('repeats', 'language', 'low', (c) => { const n = new Map<string, number>(); (c.texts.map((t) => t.value).join(' ').toLowerCase().match(/\p{L}{5,}/gu) ?? []).filter((w) => !STOPWORDS.test(w)).forEach((w) => n.set(w, (n.get(w) ?? 0) + 1)); return [...n].filter(([, k]) => k > 4).slice(0, 3).map(([w, k]) => ({ path: c.texts.find((t) => t.value.toLowerCase().includes(w))?.path, text: w, note: String(k) })); });
rule('double-word', 'language', 'mid', (c) => rewrite(c, /(?<!\p{L})(\p{L}{2,}) \1(?!\p{L})/giu, '$1'));
rule('typo', 'language', 'high', (c) => TYPOS[c.lang].flatMap(([bad, good]) => rewrite(c, new RegExp(B(bad).source, 'giu'), (m) => (m[0] === m[0].toUpperCase() ? good[0].toUpperCase() + good.slice(1) : good))));
rule('brand', 'language', 'low', (c) => [...BRANDS.flatMap(([bad, good]) => rewrite(c, new RegExp(`(?<![\\p{L}\\d./@])${bad}(?![\\p{L}\\d./])`, 'gu'), good)), ...skills(c).flatMap((e) => { const b = BRANDS.find(([bad]) => bad === e.title.trim()); return b ? [{ path: field(e, 'title'), text: e.title, fix: { after: b[1], resume: (r: Context['r']) => setPath(r, field(e, 'title'), b[1]) } }] : []; })]);
rule('spaces', 'language', 'low', (c) => rewrite(c, / {2,}|\t+/g, ' '));
rule('punctuation', 'language', 'low', (c) => rewrite(rewriteReady(c), /\s+([,.;:!?])(?=\s|$)|([,;])(?=\p{L})/gu, (_m, a: string, b: string) => (a ? a : `${b} `)));
rule('quotes', 'language', 'low', (c) => rewrite(c, /"([^"\n]+)"/g, '„$1”'), 'pl');
rule('dash', 'language', 'low', (c) => rewrite(c, / - /g, ' – '));
rule('orphans', 'language', 'low', (c) => { const all = rewrite(c, /(?<=^|[\s (])([aiouwzAIOUWZ]) (?=\S)/g, '$1 '); return all.length ? [{ path: all[0].path, note: String(all.length), fix: { resume: (r) => all.reduce((x, h) => h.fix!.resume!(x), r) } }] : []; }, 'pl');
rule('long-sentence', 'language', 'mid', (c) => c.texts.filter((t) => t.kind !== 'bullet').flatMap((t) => t.value.split(/(?<=[.!?])\s+/).filter((s) => s.split(/\s+/).length > 30).slice(0, 1).map((s) => ({ path: t.path, note: String(s.split(/\s+/).length) }))));
rule('full-stops', 'language', 'low', (c) => { const all = c.bullets.filter((b) => b.value.trim()); const dots = all.filter((b) => /[^.]\.$/.test(b.value.trim())); return once(dots.length > 0 && dots.length < all.length, { path: dots[0]?.path, note: `${dots.length}/${all.length}`, fix: { resume: (r) => dots.reduce((x, b) => setPath(x, b.path, b.value.trim().replace(/\.$/, '')), r) } }); });
rule('capitals', 'language', 'low', (c) => inText(c, /((?:\p{Lu}{4,}[\s,]+){2,}\p{Lu}{3,})/u));
rule('exclamation', 'language', 'low', (c) => rewrite(c, /!+/g, '.'));
rule('lowercase', 'language', 'low', (c) => c.bullets.filter((b) => /^\p{Ll}/u.test(b.value.trim()) && !/^(iOS|iPhone|e-|eBay)/.test(b.value.trim())).map((b) => { const v = b.value.trim(); const after = v[0].toUpperCase() + v.slice(1); return { path: b.path, text: v.split(/\s+/)[0], fix: { after, resume: (r) => setPath(r, b.path, after) } }; }));

/* Form */
rule('pages', 'form', 'high', (c) => once(c.pages > 2 && c.s.template !== 'scholar' && c.s.template !== 'faculty', { note: String(c.pages) }));
rule('junior-pages', 'form', 'mid', (c) => { const total = spans(c).reduce((n, x) => n + x.s.to - x.s.from, 0); return once(c.pages === 2 && c.jobs.length > 0 && total < 60, { note: String(Math.round(total / 12)) }); });
rule('thin', 'form', 'mid', (c) => once(c.words < 120, { note: String(c.words) }));
rule('small-type', 'form', 'mid', (c) => once(c.s.size < 8.8, { note: String(c.s.size), fix: { settings: { size: 9.5 } } }));
rule('margins', 'form', 'low', (c) => once(c.s.margin < 10, { note: String(c.s.margin), fix: { settings: { margin: 13 } } }));
rule('leading', 'form', 'low', (c) => once(c.s.leading < 1.24, { note: String(c.s.leading), fix: { settings: { leading: 1.35 } } }));
const headings = (s: Settings) => s.mark || s.accent;
rule('contrast', 'form', 'mid', (c) => once(contrast(headings(c.s), c.s.paper) < 4.5 || contrast(c.s.text, c.s.paper) < 7, { note: Math.min(contrast(headings(c.s), c.s.paper), contrast(c.s.text, c.s.paper)).toFixed(1), fix: { settings: { ...(contrast(headings(c.s), c.s.paper) < 4.5 ? { [c.s.mark ? 'mark' : 'accent']: '#1f3a5f' } : {}), ...(contrast(c.s.text, c.s.paper) < 7 ? { text: '#1b1f26' } : {}) } } }));
rule('photo-abroad', 'form', 'low', (c) => once(c.r.photo.src && !c.r.photo.hidden, { fix: { resume: (r) => ({ ...r, photo: { ...r.photo, hidden: true } }) } }), 'en');
rule('mail-name', 'form', 'mid', (c) => { const m = c.r.contact.email.match(/^(.*(?:misi|kotek|kotk|buziak|sexy|crazy|lover|kocha|princess|ksiezniczk|baby|killer|diabel|aniolek|pysi|maly|szalon|cool|hot|xx|69|666).*)@/i); return once(m, { path: 'c:email', text: c.r.contact.email }); });
rule('long-link', 'form', 'low', (c) => (['website', 'linkedin', 'github'] as const).filter((k) => /^https?:\/\/|\/$|\?|www\./.test(c.r.contact[k])).map((k) => { const after = c.r.contact[k].replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\?.*$/, '').replace(/\/$/, ''); return { path: `c:${k}`, text: c.r.contact[k], fix: { after, resume: (r) => setPath(r, `c:${k}`, after) } }; }));

/* Privacy */
const pesel = (v: string) => { const d = [...v].map(Number); const w = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]; const m = d[2] * 10 + d[3]; return (10 - (w.reduce((n, x, i) => n + x * d[i], 0) % 10)) % 10 === d[10] && m % 20 >= 1 && m % 20 <= 12; };
const everywhere = (c: Context, re: RegExp): Hit[] => {
  const spots: [string, string][] = [...c.texts.map((t): [string, string] => [t.path, t.value]), ...CONTACT_KEYS.map((k): [string, string] => [`c:${k}`, c.r.contact[k]]), ['c:jobTitle', c.r.contact.jobTitle], ...c.sections.flatMap((s) => s.entries.flatMap((e): [string, string][] => [[field(e, 'title'), e.title], [field(e, 'org'), e.org]]))];
  return spots.flatMap(([path, v]) => { const m = v.match(re); return m ? [{ path, text: (m[1] ?? m[0]).trim() }] : []; });
};
rule('pesel', 'privacy', 'high', (c) => everywhere(c, /\b\d{11}\b/).filter((h) => h.path !== 'c:phone' && pesel(h.text!)).map((h) => ({ ...h, fix: { resume: (r) => setPath(r, h.path!, (c.texts.find((t) => t.path === h.path)?.value ?? h.text!).replace(h.text!, '').replace(/PESEL:?\s*/i, '').trim()) } })));
rule('id-number', 'privacy', 'high', (c) => everywhere(c, /\b((?:[A-Z]{3} ?\d{6})|(?:[A-Z]{2} ?\d{7}))\b/));
rule('iban', 'privacy', 'high', (c) => everywhere(c, /\b((?:[A-Z]{2})?\d{2}(?: ?\d{4}){4,6})\b/));
rule('birth', 'privacy', 'low', (c) => everywhere(c, /(data urodzenia|urodzon[ay]|ur\. ?\d|date of birth|born (?:on|in)|\bDOB\b|wiek:? ?\d{2}|\bage:? ?\d{2})/i));
rule('marital', 'privacy', 'mid', (c) => everywhere(c, B('stan cywilny|żonaty|zamężna|mężatka|kawaler|panna|rozwiedzion\\p{L}*|marital status|married|single, no|divorced')));
rule('family', 'privacy', 'mid', (c) => everywhere(c, B('dzieci: ?\\d|dwoje dzieci|jedno dziecko|bezdzietn\\p{L}*|children: ?\\d|no children|two children|mother of|father of|imiona rodziców|imię ojca|imię matki')));
rule('belief', 'privacy', 'mid', (c) => everywhere(c, B('wyznanie|katoli\\p{L}*|bezpartyjn\\p{L}*|członek partii|religion|catholic|church member|political party')));
rule('health', 'privacy', 'mid', (c) => everywhere(c, B('stan zdrowia|w ciąży|choroba|orzeczenie o niepełnosprawności|pregnan\\p{L}*|health status|disability|chronic')));
rule('street', 'privacy', 'low', (c) => { const v = c.r.contact.location; const m = v.match(/(?:\bul\.|\bal\.|\bos\.|street|road|\bst\.|avenue)|\d{2}-\d{3}|\d+\s?\/\s?\d+/i); const after = v.split(',').map((x) => x.replace(/\d{2}-\d{3}\s*/, '').trim()).filter((x) => x && !/\d|\bul\.|\bal\.|\bos\.|street|road|avenue/i.test(x)).join(', '); return once(m, { path: 'c:location', text: v, fix: after ? { after, resume: (r) => setPath(r, 'c:location', after) } : undefined }); });
rule('salary', 'privacy', 'mid', (c) => everywhere(c, /((?:oczekiwania finansowe|wynagrodzenie|zarobki|pensj\p{L}+|salary|expected pay)[^.\n]{0,20}\d[\d ]{2,})/iu));
rule('third-party', 'privacy', 'mid', (c) => c.sections.filter((s) => s.kind === 'references').flatMap((s) => s.entries).filter((e) => /@|\d{3}[ -]?\d{3}[ -]?\d{3}/.test(`${e.org} ${e.link} ${e.text}`)).map((e) => ({ path: field(e, 'title'), text: e.title })));

/* The same texts without doubled spaces, so one fault is not reported twice. */
function rewriteReady(c: Context): Context {
  return { ...c, texts: c.texts.filter((t) => !/\s{2,}[,.;:!?]/.test(t.value) || !/ {2,}/.test(t.value)) };
}
export const RULES = R;
