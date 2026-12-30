/* The look of an imported CV: a page painted here pixel by pixel, with made-up people, is read back as layout, colours and type. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { findBand, findPhoto, findSide, fitFont, readLook, type Mark, type Measure, type Pixels } from '../src/lib/look';
import { pdfLines, type Fragment } from '../src/lib/pdfLines';
import { parseCvText } from '../src/lib/parseCv';
import { fromText } from '../src/lib/importFile';
import { DEFAULT_SETTINGS, normaliseSettings } from '../src/lib/model';
import { templateSettings } from '../src/lib/templates';

const [W, H] = [900, 1273];
type Rgb = [number, number, number];
const WHITE: Rgb = [255, 255, 255];
const SAND: Rgb = [209, 201, 181];
const OLIVE: Rgb = [140, 133, 103];
const INK: Rgb = [30, 30, 30];

function paper(): Pixels & { box: (x: number, y: number, w: number, h: number, c: Rgb) => void; dot: (x: number, y: number, c: Rgb) => void } {
  const data = new Uint8ClampedArray(W * H * 4).fill(255);
  const dot = (x: number, y: number, c: Rgb) => { const i = (y * W + x) * 4; data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; };
  return { data, width: W, height: H, dot, box: (x, y, w, h, c) => { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) dot(a, b, c); } };
}
const noise = (x: number, y: number): Rgb => [40 + ((x * 37 + y * 91) % 180), 30 + ((x * 53 + y * 17) % 180), 20 + ((x * 11 + y * 71) % 180)];
const measure: Measure = (text, font) => font === 'poppins' ? text.length * 0.62 : [...text].reduce((n, c) => n + (c === 'i' ? 0.2 : 0.6), 0);

function page() {
  const p = paper();
  const marks: Mark[] = [];
  const write = (text: string, x: number, y: number, size: number, color: Rgb = INK, stroke = 2) => {
    const width = Math.round(text.length * size * 0.62);
    for (let a = x; a < x + width; a += 8) p.box(a, y, stroke, Math.round(size * 0.71), color);
    marks.push({ text, x0: x, y0: y, x1: x + width, y1: y + Math.round(size * 0.71) });
  };
  p.box(0, 0, 390, H, SAND);
  p.box(250, 75, 650, 200, OLIVE);
  for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (Math.hypot(x - 120, y - 120) < 120) p.dot(50 + x, 52 + y, noise(x, y));
  write('ALICJA', 370, 120, 48, WHITE, 3);
  write('WRZOSEK', 370, 175, 48, WHITE, 3);
  write('alicja@example.com', 60, 330, 15);
  write('+48 600 100 200', 60, 365, 15);
  write('UMIEJĘTNOŚCI', 60, 440, 24, INK, 4);
  ['- planowanie tras', '- obsługa kasy sklepu', '- praca w zespole'].forEach((s, i) => write(s, 70, 490 + i * 30, 15));
  write('O MNIE', 435, 330, 24, INK, 4);
  ['Planuję trasy dostaw i lubię porządek', 'w papierach, a po pracy naprawiam rowery', 'dla sąsiadów z całego osiedla'].forEach((s, i) => write(s, 435, 380 + i * 24, 15));
  write('DOŚWIADCZENIE ZAWODOWE', 435, 520, 24, INK, 4);
  p.box(435, 545, 420, 2, INK);
  p.box(435, 355, 420, 2, INK);
  p.box(60, 465, 280, 2, INK);
  ['Dyspozytorka transportu', 'Zielona Dolina, Rzeszów', '11.2023 - nadal'].forEach((s, i) => write(s, 435, 570 + i * 24, 15));
  return { p, marks };
}
const facts = { name: 'ALICJA WRZOSEK', title: '', contacts: ['alicja@example.com', '+48 600 100 200'], orgs: ['Zielona Dolina'], skills: ['planowanie tras'], companyFirst: false, pages: 1 };

test('a tinted column, a band and a round photo are found', () => {
  const { p, marks } = page();
  const side = findSide(p);
  assert.equal(side.place, 'left');
  assert.ok(Math.abs(side.at - 390) < 6, String(side.at));
  const band = findBand(p, { x: 390, y: 0, w: 510, h: H }, side.paper);
  assert.ok(band && Math.abs(band.y - 75) < 4 && Math.abs(band.h - 200) < 6 && band.x + band.w === W, JSON.stringify(band));
  const photo = findPhoto(p, marks, [side.paper, side.color, band!.color]);
  assert.ok(photo?.round && Math.abs(photo.x - 50) < 6 && Math.abs(photo.w - 240) < 10, JSON.stringify(photo));
});

test('a plain page has no column, band or photo', () => {
  const p = paper();
  assert.equal(findSide(p).place, null);
  assert.equal(findBand(p, { x: 0, y: 0, w: W, h: H }, WHITE), null);
  assert.equal(findPhoto(p, [], [WHITE]), null);
});

test('a flat box is not taken for a photo', () => {
  const p = paper();
  p.box(600, 40, 200, 220, [120, 160, 150]);
  assert.equal(findPhoto(p, [], [WHITE]), null);
});

test('the page becomes settings in millimetres and colours', () => {
  const { p, marks } = page();
  const { settings, photo, side } = readLook(p, marks, measure, facts);
  const own = settings.own!;
  assert.equal(settings.template, 'own');
  assert.equal(own.layout, 'left');
  assert.equal(own.sideFill, '#d1c9b5');
  assert.equal(own.bandFill, '#8c8567');
  assert.equal(own.nameColor, '#ffffff');
  assert.equal(own.nameRows, 2);
  assert.equal(own.contacts, 'side');
  assert.equal(settings.heading, 'rule');
  assert.equal(own.entry, 'under');
  assert.ok(own.photoRound && photo);
  assert.ok(Math.abs(settings.side - 43) < 1.1, String(settings.side));
  assert.ok(Math.abs(own.nameX - (370 * 210) / 900) < 0.5);
  assert.deepEqual(side, ['skills']);
});

test('the font whose widths agree is chosen, a name in the file decides at once', () => {
  const row = (text: string, face?: string): Mark => ({ text, x0: 0, y0: 0, x1: text.length * 0.62 * 15, y1: 12, face });
  const texts = ['Planuję trasy dostaw co tydzień', 'Obsługuję klientów w biurze', 'Liczę koszty paliwa i postoju', 'Prowadzę grafik kierowców'];
  assert.equal(fitFont(texts.map((t) => row(t)), measure)?.font, 'poppins');
  assert.equal(fitFont(texts.map((t) => row(t, 'Inter-Regular')), measure)?.font, 'inter');
});

test('damaged look values fall back, and the look survives another template', () => {
  const { p, marks } = page();
  const { settings } = readLook(p, marks, measure, facts);
  const other = templateSettings('modern', settings);
  assert.equal(other.template, 'modern');
  const back = templateSettings('own', normaliseSettings(JSON.parse(JSON.stringify(other))));
  assert.equal(back.template, 'own');
  assert.equal(back.font, settings.font);
  assert.equal(back.accent, settings.accent);
  assert.equal(back.size, settings.size);
  const broken = normaliseSettings({ ...settings, own: { ...settings.own, nameX: 'x', sideFill: 'url(//example.com)', layout: 'up', base: 7 } });
  assert.equal(broken.own!.sideFill, '');
  assert.equal(broken.own!.layout, 'single');
  assert.equal(typeof broken.own!.nameX, 'number');
  assert.equal(normaliseSettings({ ...DEFAULT_SETTINGS, template: 'own' }).template, 'classic');
});

const part = (str: string, x: number, y: number, size = 10, font = 'f1'): Fragment => ({ str, x, y, width: str.length * size * 0.5, size, font });

test('a wrapped line is joined, separate points are not', () => {
  const lines = pdfLines([
    part('Doświadczenie', 40, 700, 12, 'f2'),
    part('Planuję codzienne trasy pojazdów do sklepów w trzech', 40, 680), part('województwach', 40, 667),
    part('Skróciłam czas załadunku', 40, 650), part('Wdrożyłam awizację dostaw', 40, 633),
  ], 595);
  assert.deepEqual(lines, ['Doświadczenie', 'Planuję codzienne trasy pojazdów do sklepów w trzech województwach', 'Skróciłam czas załadunku', 'Wdrożyłam awizację dostaw']);
});

test('the largest line comes first even after a side column, and an address broken in two is whole', () => {
  const left = ['Kontakt', 'linkedin.com/in/alicja-', 'wrzosek', 'Umiejętności', 'planowanie', 'kasa', 'zespół'].map((s, i) => part(s, 40, 760 - i * 14));
  const right = ['Podsumowanie', 'Planuję trasy dostaw w firmie', 'Doświadczenie', 'Dyspozytorka', 'Zielona Dolina', 'Tarnobrzeg'].map((s, i) => part(s, 230, 700 - i * 20, 10, i % 2 ? 'f1' : 'f2'));
  const lines = pdfLines([...left, part('Alicja Wrzosek', 230, 760, 26, 'f2'), part('Koordynatorka logistyki', 230, 738, 11, 'f3'), ...right], 595);
  assert.deepEqual(lines.slice(0, 2), ['Alicja Wrzosek', 'Koordynatorka logistyki']);
  assert.ok(lines.includes('linkedin.com/in/alicja-wrzosek'), lines.join(' / '));
});

test('tags far apart in one row stay separate', () => {
  assert.deepEqual(pdfLines([part('Planowanie tras', 40, 700), part('SAP EWM', 135, 700), part('Incoterms', 190, 700)], 595), ['Planowanie tras | SAP EWM | Incoterms']);
});

test('a certificate with one date: beside the title or under it', () => {
  const titles = (text: string) => parseCvText(text).extras.certificates.map((e) => [e.title, e.org, e.to]);
  assert.deepEqual(titles('Certyfikaty\nKompetencje zawodowe 2020\nTransport drogowy'), [['Kompetencje zawodowe', 'Transport drogowy', '2020']]);
  assert.deepEqual(titles('Certyfikaty\nKompetencje zawodowe\nTransport drogowy\n2020'), [['Kompetencje zawodowe', 'Transport drogowy', '2020']]);
  assert.deepEqual(titles('Certyfikaty\nKurs Excela 2021\nKurs BHP 2022'), [['Kurs Excela 2021', '', ''], ['Kurs BHP 2022', '', '']]);
});

test('sections keep the order and the titles of the file', () => {
  const resume = fromText('Alicja Wrzosek\nKoordynatorka\nKontakt\nalicja@example.com\n+48 600 100 200\nRzeszów\nUmiejętności\nplanowanie tras\nPROJEKTY\nMapa objazdów\nO mnie\nLubię porządek.');
  assert.deepEqual(resume.sections.map((s) => [s.kind, s.title]), [['skills', 'Umiejętności'], ['projects', 'PROJEKTY'], ['summary', 'O mnie']]);
  assert.equal(resume.contact.location, 'Rzeszów');
});
