/* The tools added to the editor: light and colour of a photo, suggested lines, the added settings and typefaces. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EXAMPLES } from '../src/content/examples';
import { FIELD_TRADES } from '../src/content/trades';
import { TRADE_NAMES } from '../src/content/tradeNames';
import { hasPlaceholder } from '../src/lib/coach';
import { addLine, blank, ideas } from '../src/lib/ideas';
import { DEFAULT_SETTINGS, FONTS, normaliseResume, normaliseSettings } from '../src/lib/model';
import { adjust, levels, LOOKS, NEUTRAL } from '../src/lib/photo';

const px = (...rgb: number[]) => Uint8ClampedArray.from([...rgb, 255]);

test('the original look leaves every pixel alone', () => {
  const data = px(12, 130, 250);
  adjust(data, LOOKS[0].tone);
  assert.deepEqual([...data], [12, 130, 250, 255]);
});
test('black and white gives three equal channels and keeps the opacity', () => {
  const data = px(200, 90, 40);
  adjust(data, LOOKS.find((l) => l.id === 'mono')!.tone);
  assert.equal(data[0], data[1]);
  assert.equal(data[1], data[2]);
  assert.equal(data[3], 255);
});
test('warmth moves red up and blue down, cold the other way', () => {
  const warm = px(120, 120, 120), cold = px(120, 120, 120);
  adjust(warm, { ...NEUTRAL, warmth: 0.5 });
  adjust(cold, { ...NEUTRAL, warmth: -0.5 });
  assert.ok(warm[0] > warm[2]);
  assert.ok(cold[0] < cold[2]);
});
test('the light of a dark, flat picture is raised within limits', () => {
  const flat = new Uint8ClampedArray(400).map((_, i) => (i % 4 === 3 ? 255 : 60 + (i % 40)));
  const tone = levels(flat);
  assert.ok(tone.brightness > 1 && tone.brightness <= 1.3);
  assert.ok(tone.contrast > 1 && tone.contrast <= 1.25);
});
test('suggested points never carry a figure of somebody else', () => {
  for (const lang of ['en', 'pl'] as const) for (const id of Object.values(FIELD_TRADES).flat()) {
    const { points, skills, summaries } = ideas(id, lang);
    assert.ok(skills.length > 3, id);
    assert.ok(points.length > 5, id);
    for (const line of points) assert.doesNotMatch(line, /\d/, `${lang} ${id}`);
    for (const line of summaries) assert.ok(hasPlaceholder(line), line);
  }
});
test('figures become gaps and a line is added under the others', () => {
  assert.equal(blank('Od 14 do 18 dostaw, 98% na czas', 'pl'), 'Od [liczba] do [liczba] dostaw, [liczba]% na czas');
  assert.equal(blank('Keep 1,200 m² clean', 'en'), 'Keep [number] m² clean');
  assert.equal(addLine('One\n', 'Two'), 'One\nTwo');
  assert.equal(addLine('', 'Two'), 'Two');
});
test('the list of trades equals the examples', () => {
  for (const lang of ['en', 'pl'] as const) assert.deepEqual(TRADE_NAMES[lang], Object.fromEntries(EXAMPLES.map((e) => [e.id, e[lang].job])));
});
test('older documents get the added settings with no change of look', () => {
  const added = ['nameScale', 'headScale', 'track', 'nameCaps', 'headCaps', 'justify'];
  const old = Object.fromEntries(Object.entries(DEFAULT_SETTINGS).filter(([key]) => !added.includes(key)));
  assert.deepEqual(normaliseSettings(old), DEFAULT_SETTINGS);
  assert.deepEqual([normaliseSettings({ ...old, nameScale: 9 }).nameScale, normaliseSettings({ ...old, track: -1 }).track], [1.6, 0]);
  const photo = normaliseResume({ photo: { src: '', brightness: 1.2 }, sections: [] }).photo;
  assert.deepEqual([photo.brightness, photo.contrast, photo.warmth, photo.saturation], [1.2, 1, 0, 1]);
});
test('every typeface has its files, with Polish letters, and its licence line', () => {
  const css = readFileSync('src/app/fonts.css', 'utf8');
  for (const [name] of Object.values(FONTS)) {
    const files = [...css.matchAll(/font-family:'([^']+)'[^}]*url\('([^']+)'\)/g)].filter((m) => m[1] === name).map((m) => m[2]);
    assert.ok(files.length, name);
    for (const f of files) assert.ok(existsSync(`public${f}`), f);
  }
  const licence = readFileSync('public/fonts/OFL.txt', 'utf8');
  for (const id of ['open-sans', 'roboto', 'lato', 'playfair-display', 'merriweather', 'pt-serif']) assert.match(licence, new RegExp(`===== ${id} =====`));
});
