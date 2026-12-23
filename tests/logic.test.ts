/* Unit tests for the builder logic and the example content. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unzipSync, strFromU8 } from 'fflate';
import { EXAMPLES, templateSettings } from '@/content/examples';
import { toResume } from '@/content/person';
import { review } from '@/lib/ats';
import { coachLine, startsWithVerb } from '@/lib/coach';
import { buildDocx } from '@/lib/docx';
import { move, push, redo, startHistory, undo } from '@/lib/history';
import { fromJsonResume, toJsonResume } from '@/lib/jsonresume';
import { addDoc, deleteDoc, duplicateDoc, makeDoc, parseLibrary, renameDoc } from '@/lib/library';
import { matchAdvert } from '@/lib/match';
import { DEFAULT_SETTINGS, emptyResume, normaliseResume, normaliseSettings, sectionOrder, TEMPLATE_IDS } from '@/lib/model';
import { pageCount, pageSpacers } from '@/lib/paginate';
import { parseCvText } from '@/lib/parseCv';
import { pdfLines } from '@/lib/pdfLines';
import { plainText, robotView } from '@/lib/robot';
import { TEMPLATES } from '@/lib/templates';

const developer = () => toResume(EXAMPLES[0].en.person, 'en');

test('every example is complete and reads cleanly to the robot', () => {
  assert.ok(EXAMPLES.length >= 12);
  for (const example of EXAMPLES) {
    for (const lang of ['en', 'pl'] as const) {
      const resume = toResume(example[lang].person, lang);
      const faults = robotView(resume, templateSettings('classic'), lang).flatMap((l) => l.faults.map((f) => `${f}: ${l.text}`));
      assert.deepEqual(faults, [], `${example.id} ${lang}`);
      assert.ok(review(resume, templateSettings('classic'), lang).score >= 80, `${example.id} ${lang} score`);
      assert.ok(example[lang].description.length <= 155, `${example.id} ${lang} description`);
    }
  }
});

test('there are ten templates, one per id', () => {
  assert.deepEqual(TEMPLATES.map((t) => t.id).sort(), [...TEMPLATE_IDS].sort());
  assert.equal(TEMPLATES.length, 10);
});

test('an empty CV scores zero', () => {
  assert.equal(review(emptyResume(), DEFAULT_SETTINGS, 'en').score, 0);
});

test('robot view follows section order, hidden sections and two columns', () => {
  const resume = developer();
  const text = (settings = DEFAULT_SETTINGS) => plainText(resume, settings, 'en');
  assert.ok(text().indexOf('WORK EXPERIENCE') < text().indexOf('SKILLS'));
  assert.ok(text(normaliseSettings({ order: ['skills', 'experience'] })).indexOf('SKILLS') < text(normaliseSettings({ order: ['skills', 'experience'] })).indexOf('WORK EXPERIENCE'));
  assert.ok(!text(normaliseSettings({ hidden: ['skills'] })).includes('SKILLS'));
  const aside = text(templateSettings('sidebar'));
  assert.ok(aside.indexOf('SKILLS') < aside.indexOf('WORK EXPERIENCE'));
});

test('robot view marks faults and points at the field', () => {
  const resume = developer();
  resume.contact.email = 'nope';
  resume.experience[0].from = '';
  resume.experience[0].description = 'Responsible for [what]';
  const lines = robotView(resume, DEFAULT_SETTINGS, 'en');
  const faults = lines.flatMap((l) => l.faults);
  for (const fault of ['badEmail', 'noDates', 'noVerb', 'placeholder'] as const) assert.ok(faults.includes(fault), fault);
  assert.equal(lines.find((l) => l.faults.includes('badEmail'))!.field, 'f-contact-email');
});

test('line coach checks verb, number and length in both languages', () => {
  assert.deepEqual(coachLine('Reduced build time by 40% with caching', 'en'), []);
  assert.deepEqual(coachLine('Responsible for the till', 'en'), ['verb', 'number']);
  assert.ok(startsWithVerb('Skróciłam zamknięcie miesiąca o 4 dni', 'pl'));
  assert.ok(!startsWithVerb('Odpowiedzialność za kasę', 'pl'));
});

test('job match finds declined Polish words and lists the missing ones', () => {
  const resume = toResume(EXAMPLES[0].pl.person, 'pl');
  const result = matchAdvert(resume, 'Szukamy osoby do faktur i testów. Kubernetes, TypeScript, React. Kubernetes mile widziany.');
  assert.ok(result.found.some((k) => k.word === 'typescript' && k.where.includes('skills')));
  assert.ok(result.missing.some((k) => k.word === 'kubernetes'));
  assert.ok(result.score > 0 && result.score < 100);
});

test('page breaks push whole blocks, per column', () => {
  const spacers = pageSpacers([{ top: 100, height: 100, column: 0 }, { top: 950, height: 100, column: 0 }, { top: 1100, height: 50, column: 0 }, { top: 900, height: 20, column: 1 }], 1000, 50, 40);
  assert.deepEqual(spacers, [0, 100, 0, 0]);
  assert.equal(pageCount(1000, 1000), 1);
  assert.equal(pageCount(1200, 1000), 2);
});

test('undo, redo and merged typing', () => {
  let h = startHistory('a');
  h = push(h, 'b', 1000);
  h = push(h, 'bc', 1200);
  assert.equal(undo(h).present, 'a');
  assert.equal(redo(undo(h)).present, 'bc');
  h = push(h, 'x', 1300, false);
  assert.equal(undo(h).present, 'bc');
  assert.deepEqual(move([1, 2, 3], 0, 2), [2, 3, 1]);
  assert.deepEqual(move([1], 0, 5), [1]);
});

test('CV versions: add, duplicate, rename, delete and survive a reload', () => {
  const first = makeDoc('One', developer());
  let library = addDoc({ activeId: first.id, docs: [first] }, makeDoc('Two'));
  library = duplicateDoc(library, first.id, '(copy)');
  assert.equal(library.docs[2].name, 'One (copy)');
  library.docs[2].resume.contact.fullName = 'Changed';
  assert.notEqual(library.docs[0].resume.contact.fullName, 'Changed');
  library = renameDoc(library, first.id, '  Bank job ');
  library = deleteDoc(library, library.activeId);
  assert.deepEqual(library.docs.map((d) => d.name), ['Bank job', 'Two']);
  assert.equal(deleteDoc({ activeId: first.id, docs: [first] }, first.id).docs.length, 1);
  assert.equal(parseLibrary(JSON.stringify(library))!.docs.length, 2);
  assert.equal(parseLibrary('{broken'), null);
});

test('a save from the old version still opens', () => {
  const old = { contact: { fullName: 'A B' }, experience: [{ id: '1', role: 'Cook' }], skills: [] };
  const resume = normaliseResume(old);
  assert.equal(resume.experience[0].role, 'Cook');
  assert.equal(resume.experience[0].description, '');
  assert.deepEqual(resume.custom, []);
  assert.equal(normaliseResume({ photo: 'https://elsewhere/x.png' }).photo, '');
  assert.equal(sectionOrder(resume, normaliseSettings({ template: 'nope' })).length, 6);
});

test('JSON Resume round trip keeps the content', () => {
  const resume = developer();
  const back = fromJsonResume(toJsonResume(resume));
  assert.equal(back.contact.fullName, resume.contact.fullName);
  assert.equal(back.experience[0].description, resume.experience[0].description);
  assert.equal(back.experience[0].current, true);
  assert.equal(back.skills.length, resume.skills.length);
});

test('DOCX is a zip with escaped text', () => {
  const files = unzipSync(buildDocx([{ text: 'R&D <lead>', kind: 'heading' }]));
  assert.ok(strFromU8(files['word/document.xml']).includes('R&amp;D &lt;lead&gt;'));
  assert.ok(files['[Content_Types].xml']);
});

test('PDF text is split into experience, education, skills and languages', () => {
  const parsed = parseCvText(
    ['Jan Nowak', 'Doświadczenie zawodowe', 'Magazynier', 'Firma Alfa', '03.2021 – obecnie', '• Kompletowałem paczki', 'Kierowca | Firma Beta 2018 - 2020', '• Woziłem towar', 'Wykształcenie', 'Technik logistyk, ZSL 2014 - 2018', 'Umiejętności', 'Excel, Skaner RF', 'Języki', 'Angielski - B2'].join('\n'),
  );
  assert.equal(parsed.experience.length, 2);
  assert.deepEqual([parsed.experience[0].role, parsed.experience[0].company, parsed.experience[0].current], ['Magazynier', 'Firma Alfa', true]);
  assert.equal(parsed.experience[0].description, 'Kompletowałem paczki');
  assert.deepEqual([parsed.experience[1].role, parsed.experience[1].company, parsed.experience[1].to], ['Kierowca', 'Firma Beta', '2020']);
  assert.equal(parsed.education[0].from, '2014');
  assert.deepEqual(parsed.skills.map((s) => s.name), ['Excel', 'Skaner RF']);
  assert.deepEqual([parsed.languages[0].name, parsed.languages[0].level], ['Angielski', 'B2']);
});

test('two PDF columns are read one after the other, right-aligned dates are not a column', () => {
  const row = (str: string, x: number, y: number, width: number) => ({ str, x, y, width });
  const two = Array.from({ length: 8 }, (_, i) => [row(`side${i}`, 20, 700 - i * 20, 100), row(`main${i}`, 220, 700 - i * 20, 300)]).flat();
  const read = pdfLines(two, 595);
  assert.equal(read[0], 'side0');
  assert.equal(read[8], 'main0');
  const dated = Array.from({ length: 8 }, (_, i) => [row(`role${i}`, 40, 700 - i * 20, 100), row('2019 – 2021', 480, 700 - i * 20, 60)]).flat();
  assert.equal(pdfLines(dated, 595)[0], 'role0 2019 – 2021');
});
