/* A CV that is only a picture: columns found from the places of words, icons and underlines cleaned, and the text turned into sections.
   The people and companies are made up; the shapes of the lines come from real readings. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageText, splitPage, tidyLine, withMissed, type OcrLine } from '../src/lib/ocr';
import { fromText } from '../src/lib/importFile';

const line = (text: string, x: number, y: number, tall = 30, confidence = 92): OcrLine => {
  let at = x;
  const words = text.split(' ').map((t) => { const bbox = { x0: at, y0: y, x1: at + t.length * 16, y1: y + tall }; at = bbox.x1 + 12; return { text: t, confidence, bbox }; });
  return { text: `${text}\n`, confidence, words, bbox: { x0: x, y0: y, x1: at - 12, y1: y + tall } };
};
const column = (x: number, words: string) => Array.from({ length: 14 }, (_, i) => line(words, x, 700 + i * 60));

test('two columns under a wide heading become three parts', () => {
  const areas = splitPage([line('ALICJA WRZOSEKDOLIŃSKAKOWALSKAPRZYKŁADOWSKA', 350, 200, 90), ...column(100, 'umiejętność pracy w zespole'), ...column(1000, 'doświadczenie w planowaniu tras i dostaw')], 2480, 3508);
  assert.equal(areas.length, 3);
  assert.ok(areas[0].height > 290 && areas[0].height < 700, JSON.stringify(areas[0]));
  assert.ok(areas[1].width > 540 && areas[1].width < 1000);
  assert.equal(areas[1].width, areas[2].left);
});

test('a clear strip wins over one that needs a heading across it', () => {
  const areas = splitPage([line('POLITECHNIKA PRZYKŁADOWA', 100, 500), ...column(100, 'praca w zespole'), ...column(1000, 'doświadczenie w planowaniu tras i dostaw')], 2480, 3508);
  assert.equal(areas.length, 2);
  assert.ok(areas[0].width > 480 && areas[0].width < 1000);
});

test('one column and dates at the right edge stay whole', () => {
  const said = 'Planowałam trasy dla dwunastu kierowców i rozliczałam zlecenia z klientami co tydzień oraz prowadziłam grafik'.split(' ');
  const long = Array.from({ length: 24 }, (_, i) => line([...said.slice(i % 9), ...said.slice(0, i % 9)].join(' '), 150, 400 + i * 60));
  assert.deepEqual(splitPage([...long, line('2021 - 2024', 2100, 380), line('2018 - 2021', 2100, 900)], 2480, 3508), []);
  assert.deepEqual(splitPage([], 2480, 3508), []);
});

test('icons, bullets and underlines', () => {
  assert.equal(tidyLine('>| alicja@example.com'), 'alicja@example.com');
  assert.equal(tidyLine('¢ +48 600 100 200'), '+48 600 100 200');
  assert.equal(tidyLine('9 ul. Zielona 5,'), 'ul. Zielona 5,');
  assert.equal(tidyLine('+* praca w zespole'), '- praca w zespole');
  assert.equal(tidyLine('« obsługa kasy'), '- obsługa kasy');
  assert.equal(tidyLine('swobodnego_przepływu takich_danych'), 'swobodnego przepływu takich danych');
  assert.equal(tidyLine('(04.2025 - 05.2025)'), '(04.2025 - 05.2025)');
});

test('a scanned CV fills the sections', () => {
  const rows = (x: number, list: string[]) => list.map((t, i) => line(t, x, 700 + i * 60));
  const text = pageText([
    [line('ALICJA', 700, 200, 90), line('WRZOSEK', 700, 320, 90)],
    [line('sz % l', 100, 300, 30, 20), ...rows(100, ['>| alicja@example.com', '¢ +48 600 100 200', '35-001 Rzeszów', 'WYKSZTAŁCENIE', 'POLITECHNIKA PRZYKŁADOWA', '+* Logistyka, magisterka -', 'specjalizacja: Transport', 'i magazyn,', '(10.2025-nadal)', '* Logistyka, licencjat -', 'specjalizacja: Transport', '(10.2022-07.2025) - ocena 4.5', 'UMIEJĘTNOŚCI', '* obsługa kasy', '+ odporność na stres i skuteczne', 'działanie pod presją', '« praca w zespole'])],
    rows(1000, ['O MNIE', 'Planuję trasy i lubię porządek.', 'DOSWIADCZENIE ZAWODOWE', 'ZIELONA DOLINA SP. Z O.O., RZESZÓW -', 'PAKOWANIE | SORTOWANIE', '(11.2023 — nadal)', 'KLUB „SOSNA”, TARNOBRZEG -', 'RECEPCJONISTKA', '(05.2021 - 09.2021)', 'Wyrażam zgodę na przetwarzanie moich danych osobowych w procesie', 'rekrutacji zgodnie z Rozporządzeniem (UE) 2016/679 z dnia 27 kwietnia 2016 r.', 'w sprawie ochrony oséb fizycznych (RODO).']),
  ], 3508);
  const cv = fromText(text);
  assert.equal(cv.contact.fullName, 'Alicja Wrzosek');
  assert.deepEqual([cv.contact.email, cv.contact.phone, cv.contact.location], ['alicja@example.com', '+48 600 100 200', 'Rzeszów']);
  const of = (kind: string) => cv.sections.find((s) => s.kind === kind)!;
  assert.equal(of('summary').text, 'Planuję trasy i lubię porządek.');
  assert.deepEqual(of('experience').entries.map((e) => [e.title, e.org, e.from, e.to, e.current, e.text]), [
    ['PAKOWANIE I SORTOWANIE', 'ZIELONA DOLINA SP. Z O.O., RZESZÓW', '11.2023', '', true, ''],
    ['RECEPCJONISTKA', 'KLUB „SOSNA”, TARNOBRZEG', '05.2021', '09.2021', false, ''],
  ]);
  assert.deepEqual(of('education').entries.map((e) => [e.title, e.org, e.text]), [
    ['Logistyka, magisterka', 'POLITECHNIKA PRZYKŁADOWA', 'specjalizacja: Transport i magazyn'],
    ['Logistyka, licencjat', 'POLITECHNIKA PRZYKŁADOWA', 'specjalizacja: Transport, ocena 4.5'],
  ]);
  assert.deepEqual(of('skills').entries.map((e) => e.title), ['obsługa kasy', 'odporność na stres i skuteczne działanie pod presją', 'praca w zespole']);
  assert.match(cv.clause, /^Wyrażam zgodę.*osób fizycznych \(RODO\)\.$/);
});

test('points of the job before do not become the next title', () => {
  const cv = fromText('Doświadczenie\nKierowca\nZielona Dolina\n01.2020 - 02.2022\n- Rozwoziłem towar\n- Prowadziłem rozliczenia\nMagazynier\nSosna\n03.2018 - 12.2019\n- Kompletowałem zamówienia');
  assert.deepEqual(cv.sections.find((s) => s.kind === 'experience')!.entries.map((e) => [e.title, e.org]), [['Kierowca', 'Zielona Dolina'], ['Magazynier', 'Sosna']]);
});

test('an English capital I read as a bar', () => {
  assert.equal(pageText([[line('prospects. | am ready for new challenges', 100, 900)]], 3508), 'prospects. I am ready for new challenges');
  assert.match(pageText([[line('Rzeszów | www.example.com', 100, 900)]], 3508), /\|/);
});

test('a line skipped by the second reading comes back from the first', () => {
  const area = { left: 1000, top: 500, width: 1400, height: 3000 };
  const column = [line('pierwszy wiersz', 1010, 600), line('trzeci wiersz', 1010, 720)];
  const whole = [line('pierwszy wiersz', 1010, 602), line('drugi wiersz', 1010, 660), line('obca kolumna', 100, 660)];
  assert.deepEqual(withMissed(column, whole, area).map((l) => l.text.trim()), ['pierwszy wiersz', 'drugi wiersz', 'trzeci wiersz']);
});

test('a consent clause without its closing word does not run into the last job', () => {
  const cv = fromText('Experience\nReceptionist\nExample Club\n05.2021 - 09.2021\nI consent to the processing of my personal data for the purposes\nof recruitment in accordance with Regulation (EU) 2016/679 of the European Parliament and\nof the Council of 27 April 2016 on the protection of natural persons');
  assert.equal(cv.sections.find((s) => s.kind === 'experience')!.entries[0].text, '');
  assert.match(cv.clause, /natural persons$/);
});
