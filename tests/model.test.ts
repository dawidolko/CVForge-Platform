/* The document model: migration, dates, moving parts, history, versions, imports and exports. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { strFromU8, unzipSync, zipSync, strToU8 } from 'fflate';
import { buildDocx, jpegSize } from '../src/lib/docx';
import { fileName } from '../src/lib/files';
import { push, redo, startHistory, undo } from '../src/lib/history';
import { docxText, fromLinkedIn, fromText, importFile, parseCsv } from '../src/lib/importFile';
import { fromJsonResume, toJsonResume } from '../src/lib/jsonresume';
import { addVersion, deleteDoc, duplicateDoc, makeDoc, parseLibrary, restoreVersion, storeDoc } from '../src/lib/library';
import { DEFAULT_SETTINGS, dateRange, formatDate, href, languageLevel, normaliseResume, normaliseSettings, parseDate, plain, TEMPLATE_IDS, visibleSections } from '../src/lib/model';
import { addAfter, bulletsOf, duplicate, hide, nudge, placeBullet, placeContact, placeEntry, placeSection, remove, setPath, toggleList } from '../src/lib/ops';
import { pageCount, pageSpacers } from '../src/lib/paginate';
import { templateSlug } from '../src/lib/routes';
import { GROUPS, TEMPLATES } from '../src/lib/templates';
import { letterLines, letterText, plainText, textLines } from '../src/lib/text';
import { EXAMPLES } from '../src/content/examples';
import { GUIDES } from '../src/content/guides';
import { SAMPLE, sampleResume } from '../src/content/sample';
import { fieldOf, TRADES } from '../src/content/trades';

const ids = (r: ReturnType<typeof sampleResume>) => r.sections.map((s) => s.id);

test('the format of version 1 is migrated with order and hidden sections', () => {
  const r = normaliseResume({ contact: { fullName: 'Jan Kos' }, summary: 'Hej', experience: [{ id: 'a', role: 'Kucharz', company: 'Bar', from: '2020', to: '', current: true, description: 'Gotuję' }], languages: [{ name: 'Angielski', level: 'B2' }], skills: [{ name: 'HACCP', level: 3 }], custom: [{ id: 'z', title: 'Kursy', body: 'Sushi' }], photo: 'data:image/jpeg;base64,AAA' }, { order: ['custom:z', 'experience'], hidden: ['skills'] });
  assert.deepEqual(r.sections.slice(0, 2).map((s) => s.kind), ['list', 'experience']);
  assert.equal(r.sections[1].entries[0].title, 'Kucharz');
  assert.equal(r.sections.find((s) => s.kind === 'languages')!.entries[0].level, 4);
  assert.equal(r.sections.find((s) => s.kind === 'skills')!.hidden, true);
  assert.equal(r.photo.src, 'data:image/jpeg;base64,AAA');
});
test('damaged input becomes a complete document', () => {
  assert.equal(normaliseResume({ photo: 'javascript:alert(1)', sections: [{ kind: 'nope' }, { kind: 'text', entries: 'x' }] }).sections.length, 1);
  assert.equal(normaliseResume(null).photo.src, '');
  const s = normaliseSettings({ template: 'x', size: 99, accent: 'red' });
  assert.deepEqual([s.template, s.size, s.accent], ['classic', 13, DEFAULT_SETTINGS.accent]);
  assert.equal(parseLibrary('{', 'pl'), null);
});
test('dates', () => {
  assert.deepEqual(['03.2022', '2022-03', 'marzec 2022', 'March 2022', '2022'].map((d) => parseDate(d)?.month), [3, 3, 3, 3, 0]);
  assert.equal(formatDate('03.2022', 'MMM YYYY', 'pl'), 'mar 2022');
  assert.equal(dateRange({ from: '03.2022', to: '', current: true }, 'obecnie', 'YYYY', 'pl'), '2022 – obecnie');
  assert.equal(languageLevel('ojczysty'), 7);
});
test('links and light markup', () => {
  assert.deepEqual([href('a@b.pl'), href('+48 600 1', 'phone'), href('github.com/x'), href('javascript:alert(1)'), href('Rzeszów', 'location')], ['mailto:a@b.pl', 'tel:+486001', 'https://github.com/x', '', '']);
  assert.equal(plain('**Led** a *team*, [site](https://a.b)'), 'Led a team, site');
});
test('sections, entries, points and contact items move', () => {
  const r = sampleResume('pl');
  assert.deepEqual(ids(placeSection(r, 'edu', 'sum', 'side')).slice(0, 2), ['edu', 'sum']);
  assert.equal(placeSection(r, 'edu', null, 'side').sections.at(-1)!.col, 'side');
  assert.deepEqual(placeEntry(r, 'x1', 'exp', 'x0').sections[1].entries.map((e) => e.id), ['x1', 'x0']);
  assert.equal(placeEntry(r, 'x1', 'edu', null).sections.find((s) => s.id === 'edu')!.entries.length, 2);
  assert.equal(placeEntry(r, 'x1', 'ski', null), r);
  const b = placeBullet(r, 'x0', 0, 'x0', 3);
  assert.equal(bulletsOf(b, 'x0')[2], bulletsOf(r, 'x0')[0]);
  const c = placeBullet(r, 'x0', 0, 'x1', 1);
  assert.deepEqual([bulletsOf(c, 'x0').length, bulletsOf(c, 'x1').length], [2, 3]);
  assert.equal(placeContact(r, 'phone', 'email').contact.order[0], 'phone');
  assert.deepEqual(ids(nudge(r, { type: 'section', id: 'exp' }, -1)).slice(0, 2), ['exp', 'sum']);
});
test('edit, duplicate, hide, remove and add', () => {
  const r = sampleResume('en');
  assert.equal(setPath(r, 'b:x0:1', 'New').sections[1].entries[0].text.split('\n')[1], 'New');
  assert.equal(setPath(r, 'c:phone', '1').contact.phone, '1');
  const d = duplicate(r, { type: 'entry', id: 'x0' }).sections[1].entries;
  assert.ok(d.length === 3 && d[1].id !== 'x0' && d[1].title === d[0].title);
  assert.equal(hide(r, { type: 'section', id: 'exp' }).sections[1].hidden, true);
  assert.equal(remove(r, { type: 'bullet', id: 'x0', index: 0 }).sections[1].entries[0].text.split('\n').length, 2);
  assert.equal(addAfter(r, { type: 'bullet', id: 'x0', index: 0 }, '')!.focus, 'b:x0:1');
});
test('history merges quick typing and versions can be restored', () => {
  let h = startHistory(0);
  h = push(h, 1, 1000); h = push(h, 2, 1200); h = push(h, 3, 9000);
  assert.equal(undo(h).present, 2);
  assert.equal(undo(undo(h)).present, 0);
  assert.equal(redo(undo(h)).present, 3);
  const doc = addVersion(makeDoc('CV', 'pl', sampleResume('pl')), 'Wysłane');
  const changed = { ...doc, resume: setPath(doc.resume, 'c:phone', 'x') };
  assert.equal(restoreVersion(changed, doc.versions[0].id).resume.contact.phone, '+48 600 000 114');
  const lib = duplicateDoc({ activeId: doc.id, docs: [doc] }, doc.id, 'Kopia');
  assert.equal(lib.docs.length, 2);
  assert.equal(deleteDoc(deleteDoc(lib, doc.id), lib.activeId).docs.length, 1);
});
test('JSON Resume survives a round trip', () => {
  const back = fromJsonResume(toJsonResume(sampleResume('en')));
  assert.equal(back.contact.fullName, 'Thomas Hartwell');
  assert.equal(back.sections.find((s) => s.kind === 'experience')!.entries[0].text.split('\n').length, 3);
  assert.deepEqual(back.sections.find((s) => s.kind === 'languages')!.entries.map((e) => e.level), [7, 4]);
});
test('LinkedIn export and CSV quoting', async () => {
  assert.deepEqual(parseCsv('a,b\n"x, ""y""","l1\nl2"\n'), [{ a: 'x, "y"', b: 'l1\nl2' }]);
  const files = { 'Profile.csv': 'First Name,Last Name,Headline,Summary\nAda,Nowak,Analyst,Hi\n', 'Positions.csv': 'Company Name,Title,Description,Location,Started On,Finished On\nAcme,Analyst,Did it,Lublin,Mar 2020,\n' };
  assert.equal(fromLinkedIn(files).sections.find((s) => s.kind === 'experience')!.entries[0].current, true);
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])));
  assert.equal((await importFile(new File([zip as BlobPart], 'export.zip'))).resume.contact.fullName, 'Ada Nowak');
  await assert.rejects(importFile(new File(['x'], 'a.exe')), /type/);
});
test('DOCX export can be read back', async () => {
  const r = sampleResume('pl');
  const docx = buildDocx(textLines(r, DEFAULT_SETTINGS, 'pl'));
  assert.match(docxText(strFromU8(unzipSync(docx)['word/document.xml'])), /Alicja Wrzosek/);
  const got = await importFile(new File([docx as BlobPart], 'cv.docx'));
  assert.equal(got.resume.contact.fullName, 'Alicja Wrzosek');
  assert.equal(got.resume.contact.phone, '+48 600 000 114');
  assert.equal(got.resume.sections.find((s) => s.kind === 'experience')!.entries.length, 2);
  assert.match(got.resume.clause, /RODO/);
  assert.match(plainText(r, DEFAULT_SETTINGS, 'pl'), /DOŚWIADCZENIE ZAWODOWE\nKoordynatorka/);
  assert.equal(fromText('nothing here').contact.email, '');
});
test('DOCX keeps bold, italics, links, colours and the photo', () => {
  const r = setPath(setPath(sampleResume('en'), 'b:x0:0', 'Plan **24 vehicles** and *180 shops* at [the site](https://example.com/a?b=1&c=2)'), 'c:phone', '');
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xc0, 0, 11, 8, 0, 90, 0, 60, 1, 1, 17, 0, 0xff, 0xd9]);
  assert.deepEqual(jpegSize(jpeg), [60, 90]);
  const files = unzipSync(buildDocx(textLines(r, DEFAULT_SETTINGS, 'en'), { settings: { ...DEFAULT_SETTINGS, accent: '#1f3a5f', mark: '#b02a1e' }, photo: r.photo }, jpeg));
  const body = strFromU8(files['word/document.xml']);
  assert.match(body, /<w:b\/>.*?24 vehicles/);
  assert.match(body, /<w:i\/>.*?180 shops/);
  assert.match(body, /<w:hyperlink /);
  assert.match(strFromU8(files['word/_rels/document.xml.rels']), /example\.com\/a\?b=1&amp;c=2/);
  assert.match(strFromU8(files['word/styles.xml']), /B02A1E/i);
  assert.ok(Object.keys(files).some((f) => f.startsWith('word/media/')));
  assert.match(body, /<w:drawing>/);
});
test('the letter as lines carries the sender, the subject and every paragraph', () => {
  const r = sampleResume('pl');
  const letter = { ...makeDoc('CV', 'pl', r).letter, subject: 'Dyspozytor', body: 'Pierwszy akapit.\n\nDrugi akapit.' };
  const text = letterText(letter, r);
  for (const part of ['Alicja Wrzosek', 'Dyspozytor', 'Pierwszy akapit.', 'Drugi akapit.']) assert.ok(text.includes(part), part);
  assert.match(docxText(strFromU8(unzipSync(buildDocx(letterLines(letter, r)))['word/document.xml'])), /Drugi akapit/);
});
test('a paragraph turns into a list and back', () => {
  assert.equal(toggleList('Jedno. Drugie.'), '• Jedno.\n• Drugie.');
  assert.equal(toggleList('• a\n• b'), 'a\nb');
  assert.equal(toggleList('a\n\nb'), '• a\n• b');
});
test('the second colour is optional and checked', () => {
  const doc = makeDoc('CV', 'en', sampleResume('en'));
  const of = (mark: unknown) => normaliseSettings({ ...doc.settings, mark }).mark;
  assert.equal(of('#B02A1E').toLowerCase(), '#b02a1e');
  assert.equal(of('red'), '');
  assert.equal(of(undefined), '');
});
test('page breaks', () => {
  assert.deepEqual(pageSpacers([{ top: 40, height: 900, column: 0 }, { top: 950, height: 200, column: 0 }], 1100, 50, 50), [0, 200]);
  assert.deepEqual(pageSpacers([{ top: 300, height: 50, column: 0, force: true }], 1100, 50, 50), [850]);
  assert.equal(pageCount(1102, 1100), 1);
  assert.equal(fileName('Łucja Żak-Wąs'), 'cv-lucja-zak-was');
});
test('templates, examples and guides are complete and their addresses unique', () => {
  assert.ok(TEMPLATES.length >= 24 && TEMPLATES.length === TEMPLATE_IDS.length);
  for (const g of GROUPS) assert.ok(TEMPLATES.some((t) => t.group === g), g);
  assert.equal(EXAMPLES.length, 24);
  for (const lang of ['en', 'pl'] as const) {
    for (const e of EXAMPLES) { const x = TRADES[lang][e.id]; assert.ok(x.words.length >= 6 && x.pairs.length >= 3 && x.faq.length >= 2 && fieldOf(e.id), e.id); }
    const slugs = [...TEMPLATES.map((t) => templateSlug(lang, t.id)), ...EXAMPLES.map((e) => e[lang].slug), ...GUIDES.map((g) => g[lang].slug)];
    assert.equal(new Set(slugs).size, slugs.length);
    for (const g of GUIDES) assert.ok(g[lang].title.length < 60 && g[lang].description.length < 155, `${g.id} ${lang} ${g[lang].title.length} ${g[lang].description.length}`);
  }
});

test('a DOCX link leads only to a web, mail or phone address', async () => {
  const { runs } = await import('../src/lib/docx');
  for (const address of ['file://host/a', 'javascript:alert(1)', 'smb://host/share']) {
    const links: string[] = [];
    const xml = runs(`[name](${address})`, links);
    assert.deepEqual(links, []);
    assert.ok(!xml.includes('w:hyperlink'));
  }
  const links: string[] = [];
  runs('[site](https://example.com)', links);
  assert.deepEqual(links, ['https://example.com']);
});

test('documents made outside the editor are added to what is saved', () => {
  const kept = new Map<string, string>();
  Object.assign(globalThis, { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) } });
  storeDoc('pl', makeDoc('Pierwsze', 'pl'));
  storeDoc('pl', makeDoc('Drugie', 'pl'), makeDoc('Trzecie', 'pl'));
  const library = parseLibrary(kept.values().next().value!, 'pl')!;
  assert.deepEqual(library.docs.map((d) => d.name), ['Pierwsze', 'Drugie', 'Trzecie']);
  assert.equal(library.docs.find((d) => d.id === library.activeId)!.name, 'Trzecie');
  assert.equal(new Set(library.docs.map((d) => d.id)).size, 3);
});

test('an empty sheet offers a place for skills and languages, and prints none of it', () => {
  const blank = SAMPLE.blank('en');
  assert.deepEqual(blank.sections.filter((s) => s.entries.length).map((s) => s.kind), ['experience', 'education', 'skills', 'languages']);
  assert.equal(visibleSections(blank).length, 0);
});
