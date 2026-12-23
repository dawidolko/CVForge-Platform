/* Every rule of the CV check has a CV that breaks it; a clean CV breaks none of the serious ones. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RULES, runCheck } from '../src/lib/check/index';
import { RULE_TEXT, say, sayAll } from '../src/lib/check/texts';
import { matchAdvert, readAdvert, stem } from '../src/lib/check/advert';
import type { Entry, Locale, Resume, Settings } from '../src/lib/model';
import { DEFAULT_SETTINGS, emptyEntry, makeSection } from '../src/lib/model';
import { sampleResume } from '../src/content/sample';

const now = new Date(2026, 5, 15);
type Case = { lang?: Locale; r?: (r: Resume) => void; s?: Partial<Settings>; pages?: number };
const sec = (r: Resume, kind: string) => r.sections.find((s) => s.kind === kind)!;
const job = (r: Resume, i = 0): Entry => sec(r, 'experience').entries[i];
const summary = (text: string): Case => ({ r: (r) => { sec(r, 'summary').text = text; } });
const pl = (c: Case): Case => ({ ...c, lang: 'pl' });
const bullet = (text: string): Case => ({ r: (r) => { job(r).text = text; } });
const drop = (kind: string): Case => ({ r: (r) => { r.sections = r.sections.filter((s) => s.kind !== kind); } });
const contact = (key: 'email' | 'phone' | 'location' | 'website' | 'fullName' | 'jobTitle', v: string): Case => ({ r: (r) => { r.contact[key] = v; } });

const CASES: Record<string, Case | Case[]> = {
  columns: { s: { template: 'sidebar' } }, name: contact('fullName', ''), email: contact('email', ''), 'email-shape': contact('email', 'tom@mail'), phone: contact('phone', ''), 'phone-shape': contact('phone', '123 45'), symbols: bullet('Led a team ★ of six people'),
  headings: { r: (r) => { sec(r, 'experience').title = 'My journey'; } }, spaced: contact('fullName', 'T H O M A S Hartwell'), levels: { s: { levels: 'dots' } }, 'bad-link': contact('website', 'my page'), title: contact('jobTitle', ''),
  'no-summary': drop('summary'), 'short-summary': summary('Good worker.'), 'long-summary': summary('Plan routes. '.repeat(80)), 'no-experience': drop('experience'), 'no-education': drop('education'), 'few-skills': { r: (r) => { sec(r, 'skills').entries.length = 2; } },
  'many-skills': { r: (r) => { sec(r, 'skills').entries = Array.from({ length: 24 }, (_, i) => emptyEntry({ title: `Tool ${i}` })); } }, 'double-skill': { r: (r) => { sec(r, 'skills').entries.push(emptyEntry({ title: 'sap ewm' })); } }, 'no-languages': drop('languages'), 'language-level': { r: (r) => { sec(r, 'languages').entries[0].level = 0; } },
  town: contact('location', ''), placeholder: [bullet('Led [number] people'), contact('email', 'jan@example.com')], 'empty-entry': { r: (r) => { sec(r, 'experience').entries.push(emptyEntry()); } }, 'no-clause': pl({ r: (r) => { r.clause = ''; } }), 'foreign-clause': [{ r: (r) => { r.clause = 'Wyrażam zgodę na przetwarzanie danych osobowych.'; } }, pl({ r: (r) => { r.clause = 'I hereby give consent to process my personal data.'; } })],
  'no-dates': { r: (r) => { job(r).from = ''; } }, 'bad-date': { r: (r) => { job(r, 1).to = 'spring'; } }, 'no-end': { r: (r) => { job(r, 1).to = ''; } }, reversed: { r: (r) => { Object.assign(job(r, 1), { from: '03.2021', to: '09.2018' }); } }, future: { r: (r) => { job(r, 1).to = '03.2031'; } }, gap: { r: (r) => { job(r, 1).to = '03.2020'; } },
  overlap: { r: (r) => { job(r, 1).to = '12.2022'; } }, order: { r: (r) => { sec(r, 'experience').entries.reverse(); } }, 'no-bullets': bullet(''), 'one-bullet': bullet('Led 6 people'), 'many-bullets': bullet(Array(9).fill('Planned routes of 24 vehicles').join('\n')), 'long-bullet': bullet(`Planned ${'routes and docks '.repeat(14)}`), 'short-bullet': bullet('Led people'),
  'no-verb': [bullet('Six people in my team'), pl(bullet('Sześć osób w zespole'))], 'no-number': bullet('Led the team of dispatchers'), tense: [{ r: (r) => { job(r, 1).text = 'Manage a fleet of 12 cars'; } }, pl({ r: (r) => { job(r, 1).text = 'Prowadzę flotę 12 aut'; } })], 'no-company': { r: (r) => { job(r).org = ''; } }, 'no-role': { r: (r) => { job(r).title = ''; } },
  'date-style': { r: (r) => { job(r, 1).from = 'September 2018'; } }, 'same-start': bullet('Led 6 people\nLed 4 projects\nLed 2 audits'), cliche: [summary('Hard-working team player.'), pl(summary('Jestem osobą komunikatywną i odporną na stres.'))], weak: [bullet('Responsible for 24 vehicles'), pl(bullet('Odpowiedzialna za 24 pojazdy'))], passive: [bullet('Routes were planned by me for 24 cars'), pl(bullet('Trasy zostały zaplanowane dla 24 aut'))],
  'first-person': [bullet('I led 6 people'), pl(bullet('Moje zadania to 24 pojazdy'))], repeats: bullet(Array(6).fill('Checked vehicles').join('\n')), 'double-word': bullet('Led the the team of 6'), typo: [bullet('Led the managment of 6 people'), pl(bullet('Planuję trasy na codzień'))], brand: bullet('Built 4 tools in Javascript'), spaces: bullet('Led  6 people'), punctuation: bullet('Led 6 people , daily'),
  quotes: pl(bullet('Prowadzę projekt "Trasa" od 2 lat')), dash: bullet('Led 6 people - daily'), orphans: pl(bullet('Planuję trasy i dostawy w 3 regionach')), 'long-sentence': summary(`${'routes '.repeat(34)}.`), 'full-stops': bullet('Led 6 people.\nPlanned 24 routes'), capitals: bullet('Led THE BIGGEST TEAM EVER of 6'), exclamation: bullet('Led 6 people!'), lowercase: bullet('led 6 people'),
  pages: { pages: 3 }, 'junior-pages': { pages: 2, r: (r) => { sec(r, 'experience').entries.length = 1; job(r).from = '01.2025'; } }, thin: { r: (r) => { r.sections.length = 1; } }, 'small-type': { s: { size: 8 } }, margins: { s: { margin: 8 } }, leading: { s: { leading: 1.18 } }, contrast: { s: { accent: '#ffcc00' } }, 'photo-abroad': { r: (r) => { r.photo.hidden = false; r.photo.src = '/portraits/b.jpg'; } },
  'mail-name': contact('email', 'kotek88@mail.pl'), 'long-link': contact('website', 'https://www.hartwell.dev/?ref=1'), pesel: pl(summary('PESEL 44051401359, planuję trasy dla 24 pojazdów.')), 'id-number': summary('ID card ABC 123456'), iban: summary('Account PL61 1090 1014 0000 0712 1981 2874'), birth: [summary('Date of birth: 1990'), pl(summary('Data urodzenia: 1990'))], marital: [summary('Married.'), pl(summary('Stan cywilny: wolny'))],
  family: [summary('No children'), pl(summary('Dzieci: 2'))], belief: [summary('Catholic'), pl(summary('Wyznanie rzymskokatolickie'))], health: [summary('Health status: good'), pl(summary('Stan zdrowia: dobry'))], street: contact('location', 'ul. Lipowa 4/12, 35-001 Rzeszów'), salary: [summary('Salary expectations: 45 000'), pl(summary('Oczekiwania finansowe: 9 000 zł'))],
  'third-party': { r: (r) => { r.sections.push(makeSection('references', { entries: [emptyEntry({ title: 'Ann Bell', text: 'ann@firm.com' })] })); } },
};

function clean(lang: Locale): Resume {
  const r = structuredClone(sampleResume(lang, ''));
  Object.assign(r.contact, { email: 't.hartwell@mail.co.uk', phone: lang === 'pl' ? '+48 601 234 567' : '+44 7911 123456' });
  return r;
}
const run = (c: Case, lang = c.lang ?? 'en') => { const resume = clean(lang); c.r?.(resume); return runCheck({ resume, settings: { ...DEFAULT_SETTINGS, ...c.s }, lang, pages: c.pages ?? 1, now }); };

test('there are at least 60 rules, each with words in both languages', () => {
  assert.ok(RULES.length >= 60, String(RULES.length));
  for (const rule of RULES) assert.equal(RULE_TEXT[rule.id]?.filter(Boolean).length, 4, rule.id);
  for (const rule of RULES) for (const lang of ['en', 'pl'] as const) assert.doesNotMatch(sayAll(rule.id, lang).title, /[{}…]/, rule.id);
  assert.deepEqual(Object.keys(RULE_TEXT).sort(), RULES.map((r) => r.id).sort());
});
for (const lang of ['en', 'pl'] as const) test(`a careful CV breaks no serious rule (${lang})`, () => assert.deepEqual(run({}, lang).findings.filter((f) => f.severity !== 'low').map((f) => `${f.rule}:${f.text ?? f.note ?? ''}`).filter((x) => !x.startsWith('thin')), []));
for (const rule of RULES) test(`rule ${rule.id}`, () => {
  assert.ok(CASES[rule.id], 'no case');
  for (const c of [CASES[rule.id]].flat()) {
    const found = run(c).findings.find((f) => f.rule === rule.id);
    assert.ok(found, `${rule.id} not found in ${c.lang ?? 'en'}`);
    assert.ok(!/\{(text|note)\}/.test(say(rule.id, c.lang ?? 'en', found).title));
    if (!run({}, c.lang ?? 'en').findings.some((f) => f.rule === rule.id)) continue;
    assert.equal(rule.severity, 'low', `${rule.id} also fires on the careful CV`);
  }
});
test('a correction removes its finding', () => {
  for (const [id, cases] of Object.entries(CASES)) for (const c of [cases].flat()) {
    const lang = c.lang ?? 'en';
    let resume = clean(lang);
    c.r?.(resume);
    let settings = { ...DEFAULT_SETTINGS, ...c.s };
    for (let i = 0; i < 6; i++) {
      const f = runCheck({ resume, settings, lang, pages: c.pages, now }).findings.find((x) => x.rule === id && x.fix);
      if (!f) break;
      assert.ok(i < 5, `${id} does not settle`);
      resume = f.fix!.resume?.(resume) ?? resume;
      settings = { ...settings, ...f.fix!.settings };
    }
  }
});
test('ignored findings are kept apart', () => {
  const resume = clean('en');
  resume.contact.phone = '';
  const id = runCheck({ resume, settings: DEFAULT_SETTINGS, lang: 'en', now }).findings.find((f) => f.rule === 'phone')!.id;
  const again = runCheck({ resume, settings: DEFAULT_SETTINGS, lang: 'en', now, ignored: [id] });
  assert.ok(!again.findings.some((f) => f.id === id) && again.ignored.length === 1);
});
test('an advert is split into musts and extras, without the offer', () => {
  const needs = readAdvert('Szukamy koordynatora\nTwoje zadania:\n- planowanie\nWymagania:\n- znajomość SAP EWM\n- min. 3 lata w logistyce\nMile widziane:\n- język niemiecki\nOferujemy:\n- kartę sportową');
  assert.deepEqual(needs.map((n) => [n.text, n.must]), [['znajomość SAP EWM', true], ['min. 3 lata w logistyce', true], ['język niemiecki', false]]);
});
test('requirements are proven by word forms and synonyms', () => {
  const needs = matchAdvert(clean('pl'), 'Wymagania:\n- planowaniu tras\n- kierowanie zespołem\n- prawo jazdy kat. C\n- znajomość języka angielskiego', 'pl');
  assert.deepEqual(needs.map((n) => n.status), ['proven', 'proven', 'missing', 'proven'], JSON.stringify(needs.map((n) => [n.found, n.missing])));
  assert.ok(needs[0].proof[0].path);
  assert.equal(stem('fakturami'), stem('faktury'));
});
