/* Reads how an imported CV looks, so the sheet can be drawn alike: a tinted column, a colour band, the photo, places and
   sizes of the name and headings, colours, spacing and the nearest of our fonts. Works on the pixels of the first page and
   the places of its lines, for a PDF with text as well as for one that is only a picture. Knows nothing of the browser:
   the width of a text in a font is asked from `measure`.
   Mark: One line of the page in pixels; `size` is its font size and `face` the name of its font when the file says so.
   flatOf: The colour that fills most of a strip, and the share it fills.
   findSide: A column is a strip along one edge whose colour is not that of the other edge.
   findBand: Rows near the top filled with a colour of their own beside the column.
   findPhoto: The largest patch near the top that is neither a flat colour nor text. How far from its corners it begins on
   the diagonal gives the radius of the corners.
   findCard: A tinted box behind the side column that does not reach the edges of the page.
   fitFont: Widths of many lines are compared in every font; size and letter spacing are what makes them agree, and the font
   with the smallest error wins. The result breaks lines about where the file does.
   stem: The usual width of a stroke against the height of the capitals tells a bold line from a light one; the name of the
   font is trusted more when there is one (a variable font writes its weight in it as a hexadecimal number).
   slanted: Upright strokes stay in few columns; when they do so only after the line is sheared, the line is in italics.
   A value that cannot be read keeps its default, so a half-read page still gives a usable sheet. */
import type { FontId, Own, Settings } from './model';
import { DEFAULT_SETTINGS, FONT_IDS, FONTS, OWN } from './model';
import { headingOf, isDateLine } from './parseCv';

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
export type Mark = { text: string; x0: number; y0: number; x1: number; y1: number; size?: number; serif?: boolean; face?: string };
export type Measure = (text: string, font: FontId, weight: number) => number;
export type Facts = { name: string; title: string; contacts: string[]; orgs: string[]; skills: string[]; companyFirst: boolean; pages: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Look = { settings: Settings; photo: Rect | null; side: string[] };
type Rgb = [number, number, number];

const PAGE = 210;
const POINT = 25.4 / 72;
const CAPS = 0.71;
const LETTERS = /\p{L}/u;

const hex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const far = (a: Rgb, b: Rgb) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const light = (c: Rgb) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
const median = (list: number[], share = 0.5) => { const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * share))]; };
const near = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round = (n: number, step = 0.1) => Math.round(Math.round(n / step) * step * 1000) / 1000;
const fold = (s: string) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[^a-z0-9]/g, '');

const at = (p: Pixels, x: number, y: number): Rgb => {
  const i = (near(Math.round(y), 0, p.height - 1) * p.width + near(Math.round(x), 0, p.width - 1)) * 4;
  return [p.data[i], p.data[i + 1], p.data[i + 2]];
};

function flatOf(p: Pixels, r: Rect, step = 2): { color: Rgb; share: number } {
  const bins = new Map<number, { n: number; sum: Rgb }>();
  let all = 0;
  for (let y = r.y; y < r.y + r.h; y += step) for (let x = r.x; x < r.x + r.w; x += step) {
    const c = at(p, x, y);
    const key = (c[0] >> 3) * 4096 + (c[1] >> 3) * 64 + (c[2] >> 3);
    const bin = bins.get(key) ?? { n: 0, sum: [0, 0, 0] as Rgb };
    bin.n++; bin.sum = [bin.sum[0] + c[0], bin.sum[1] + c[1], bin.sum[2] + c[2]];
    bins.set(key, bin); all++;
  }
  const top = [...bins.values()].sort((a, b) => b.n - a.n)[0];
  if (!top) return { color: [255, 255, 255], share: 0 };
  const color = top.sum.map((v) => v / top.n) as Rgb;
  const close = [...bins.values()].filter((b) => far(b.sum.map((v) => v / b.n) as Rgb, color) <= 10).reduce((n, b) => n + b.n, 0);
  return { color, share: close / all };
}

export function findSide(p: Pixels): { place: 'left' | 'right' | null; at: number; color: Rgb; paper: Rgb } {
  const step = Math.max(1, Math.round(p.width / 300));
  const strips: { x: number; color: Rgb }[] = [];
  for (let x = step; x < p.width - step; x += step) strips.push({ x, color: flatOf(p, { x, y: p.height * 0.4, w: 1, h: p.height * 0.57 }).color });
  const [first, last] = [strips[1].color, strips[strips.length - 2].color];
  const none = { place: null, at: 0, color: last, paper: light(first) > light(last) ? first : last } as const;
  if (far(first, last) < 9) return none;
  let border = 0;
  let best = -1;
  for (let i = 1; i < strips.length; i++) {
    const good = strips.filter((s, j) => far(s.color, j < i ? first : last) < 9).length;
    if (good > best) { best = good; border = i; }
  }
  const x = strips[border].x;
  if (best < strips.length * 0.9 || x < p.width * 0.15 || x > p.width * 0.85) return none;
  return x < p.width / 2 ? { place: 'left', at: x, color: first, paper: last } : { place: 'right', at: x, color: last, paper: first };
}

export function findBand(p: Pixels, main: Rect, paper: Rgb): (Rect & { color: Rgb }) | null {
  const step = Math.max(1, Math.round(p.height / 500));
  type Run = { y0: number; y1: number; color: Rgb };
  let run = null as Run | null;
  let best = null as Run | null;
  for (let y = step; y < p.height * 0.45; y += step) {
    const { color, share } = flatOf(p, { x: main.x + main.w * 0.05, y, w: main.w * 0.9, h: 1 });
    const own = share > 0.3 && far(color, paper) > 12;
    if (own && run && far(run.color, color) < 12) run.y1 = y;
    else run = own ? { y0: y, y1: y, color } : null;
    if (run && (!best || run.y1 - run.y0 > best.y1 - best.y0)) best = { ...run };
  }
  if (!best || best.y1 - best.y0 < p.height * 0.03) return null;
  const { color } = best;
  let { y0, y1 } = best;
  const part = (y: number) => { let n = 0; for (let i = 0; i < 200; i++) if (far(at(p, main.x + (main.w * i) / 200, y), color) < 12) n++; return n > 24; };
  while (y0 > 0 && part(y0 - 1)) y0--;
  while (y1 < p.height * 0.6 && part(y1 + 1)) y1++;
  const filled = (x: number) => { let n = 0; for (let i = 1; i < 20; i++) if (far(at(p, x, y0 + ((y1 - y0) * i) / 20), color) < 14) n++; return n > 8; };
  let [x0, x1] = [main.x + main.w / 2, main.x + main.w / 2];
  const gap = p.width * 0.06;
  for (let x = x0, miss = 0; x > 0 && miss < gap; x--) { if (filled(x)) { x0 = x; miss = 0; } else miss++; }
  for (let x = x1, miss = 0; x < p.width && miss < gap; x++) { if (filled(x)) { x1 = x; miss = 0; } else miss++; }
  const edge = p.width * 0.012;
  if (x0 < edge) x0 = 0;
  if (x1 > p.width - edge) x1 = p.width;
  return { x: x0, y: y0 < edge ? 0 : y0, w: x1 - x0, h: y1 + 1 - (y0 < edge ? 0 : y0), color };
}

function findCard(p: Pixels, m: Mark, paper: Rgb): (Rect & { color: Rgb }) | null {
  const y = Math.round(m.y0 - 2);
  const color = at(p, m.x0, y);
  if (far(color, paper) < 7) return null;
  const same = (x: number, row: number) => far(at(p, x, row), color) < 6;
  let [x0, x1, y0, y1] = [m.x0, m.x0, y, y];
  while (x0 > 0 && same(x0 - 1, y)) x0--;
  while (x1 < p.width - 1 && same(x1 + 1, y)) x1++;
  const edge = Math.min(x0 + 3, m.x0);
  while (y0 > 0 && same(edge, y0 - 1)) y0--;
  while (y1 < p.height - 1 && same(edge, y1 + 1)) y1++;
  return x1 - x0 < p.width * 0.15 || y1 - y0 < p.height * 0.08 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, color };
}

export function findPhoto(p: Pixels, marks: Mark[], flats: Rgb[]): (Rect & { round: boolean; radius: number }) | null {
  const cell = Math.max(3, Math.round(p.width / 110));
  const [cols, rows] = [Math.floor(p.width / cell), Math.floor((p.height * 0.55) / cell)];
  const busyAt = (x: number, y: number) => { const c = at(p, x, y); return flats.every((f) => far(c, f) > 16); };
  const words = marks.filter((m) => LETTERS.test(m.text));
  const grid = Array.from({ length: rows * cols }, (_, i) => {
    const [x, y] = [(i % cols) * cell, Math.floor(i / cols) * cell];
    if (words.some((m) => m.x0 < x + cell && m.x1 > x && m.y0 < y + cell && m.y1 > y)) return false;
    let n = 0;
    for (let a = 0.5; a < 4; a++) for (let b = 0.5; b < 4; b++) if (busyAt(x + (a * cell) / 4, y + (b * cell) / 4)) n++;
    return n >= 9;
  });
  const seen = new Set<number>();
  type Box = { cells: number; x0: number; y0: number; x1: number; y1: number };
  const boxes: Box[] = [];
  grid.forEach((on, start) => {
    if (!on || seen.has(start)) return;
    const queue = [start];
    seen.add(start);
    const box = { cells: 0, x0: cols, y0: rows, x1: 0, y1: 0 };
    while (queue.length) {
      const i = queue.pop()!;
      const [x, y] = [i % cols, Math.floor(i / cols)];
      box.cells++; box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x + 1); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y + 1);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const n = ny * cols + nx; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && grid[n] && !seen.has(n)) { seen.add(n); queue.push(n); } }
    }
    boxes.push(box);
  });
  const found = boxes.sort((a, b) => b.cells - a.cells).find((b) => {
    const [w, h] = [b.x1 - b.x0, b.y1 - b.y0];
    return w >= cols * 0.1 && w <= cols * 0.6 && w / h >= 0.55 && w / h <= 1.7 && b.cells >= w * h * 0.45 && flatOf(p, { x: b.x0 * cell, y: b.y0 * cell, w: w * cell, h: h * cell }, 3).share < 0.8;
  });
  if (!found) return null;
  let [x0, y0, x1, y1] = [(found.x0 - 1) * cell, (found.y0 - 1) * cell, (found.x1 + 1) * cell, (found.y1 + 1) * cell].map((v, i) => near(v, 0, i % 2 ? p.height : p.width));
  const some = (n: number, test: (i: number) => boolean) => { let hits = 0; for (let i = 0; i < n; i++) if (test(i)) hits++; return hits > n * 0.06; };
  while (x0 < x1 && !some(y1 - y0, (i) => busyAt(x0, y0 + i))) x0++;
  while (x1 > x0 && !some(y1 - y0, (i) => busyAt(x1, y0 + i))) x1--;
  while (y0 < y1 && !some(x1 - x0, (i) => busyAt(x0 + i, y0))) y0++;
  while (y1 > y0 && !some(x1 - x0, (i) => busyAt(x0 + i, y1))) y1--;
  const [bw, bh] = [x1 - x0, y1 - y0];
  const reach = Math.min(bw, bh) / 2;
  const into = [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].map(([x, y, dx, dy]) => { let d = 1; while (d < reach && !(busyAt(x + dx * d, y + dy * d) && busyAt(x + dx * (d + 1), y + dy * (d + 1)))) d++; return d; });
  const radius = (median(into, 0.4) - 1) / (1 - Math.SQRT1_2);
  const round = radius > reach * 0.8 && bw / bh > 0.85 && bw / bh < 1.18;
  return { x: x0, y: y0, w: bw, h: bh, round, radius: round ? reach : radius < 3 ? 0 : Math.min(radius, reach * 0.8) };
}

type Fit = { size: number; spacing: number; error: number };
function fitIn(lines: Mark[], font: FontId, measure: Measure): Fit {
  let rows = lines.map((m) => ({ width: m.x1 - m.x0, one: measure(m.text, font, 400), n: m.text.length }));
  let [size, extra] = [0, 0];
  for (let turn = 0; turn < 3; turn++) {
    const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((n, r) => n + f(r), 0);
    const [aa, ab, bb, aw, bw] = [sum((r) => r.one * r.one), sum((r) => r.one * r.n), sum((r) => r.n * r.n), sum((r) => r.one * r.width), sum((r) => r.n * r.width)];
    const det = aa * bb - ab * ab;
    [size, extra] = det > 1e-6 * aa * bb ? [(aw * bb - bw * ab) / det, (aa * bw - ab * aw) / det] : [aw / aa, 0];
    if (extra < 0 || extra > size * 0.12 || size <= 0) [size, extra] = [aw / aa, 0];
    const off = rows.map((r) => Math.abs(r.width - size * r.one - extra * r.n) / r.width);
    const limit = Math.max(0.01, median(off) * 2.5);
    const kept = rows.filter((_, k) => off[k] <= limit);
    if (kept.length < 3) break;
    rows = kept;
  }
  const error = median(lines.map((m) => Math.abs(m.x1 - m.x0 - size * measure(m.text, font, 400) - extra * m.text.length) / (m.x1 - m.x0)));
  return { size, spacing: size ? extra / size : 0, error };
}

const readable = (marks: Mark[], least: number) => marks.map((m) => ({ ...m, text: m.text.replace(/^- /, '') })).filter((m) => m.text.length > least && LETTERS.test(m.text)).slice(0, 60);

const SERIFS = /serif(?!.*sans)|times|georgia|garamond|cambria|baskerville|merriweather|playfair|lora|bitter|roman(?!_)/i;
const faceFont = (face = ''): FontId | null => FONT_IDS.find((id) => fold(face).startsWith(fold(FONTS[id][0]))) ?? null;
const most = <T,>(list: T[]): T | undefined => [...new Set(list)].sort((a, b) => list.filter((x) => x === b).length - list.filter((x) => x === a).length)[0];

export function fitFont(marks: Mark[], measure: Measure): (Fit & { font: FontId }) | null {
  const lines = readable(marks, 14);
  if (lines.length < 3) return null;
  const said = most(lines.map((m) => m.face ?? ''));
  const known = faceFont(said);
  const serif = said ? SERIFS.test(said) && !/sans/i.test(said) : marks.filter((m) => m.serif).length > marks.length / 2 || null;
  const fits = (known ? [known] : FONT_IDS.filter((f) => serif === null || (FONTS[f][1] === 'serif') === serif)).map((font) => ({ font, ...fitIn(lines, font, measure) }));
  return fits.sort((a, b) => a.error - b.error)[0];
}

export function readLook(p: Pixels, given: Mark[], measure: Measure, facts: Facts): Look {
  const mm = PAGE / p.width;
  const pageH = p.height * mm;
  const side = findSide(p);
  const mainRect: Rect = side.place === 'left' ? { x: side.at, y: 0, w: p.width - side.at, h: p.height } : { x: 0, y: 0, w: side.place ? side.at : p.width, h: p.height };
  const band = findBand(p, mainRect, side.paper);
  const photo = findPhoto(p, given, [side.paper, ...(side.place ? [side.color] : []), ...(band ? [band.color] : [])]);
  const inPhoto = (m: Mark) => photo && (m.x0 + m.x1) / 2 > photo.x && (m.x0 + m.x1) / 2 < photo.x + photo.w && (m.y0 + m.y1) / 2 > photo.y && (m.y0 + m.y1) / 2 < photo.y + photo.h;
  const marks = given.filter((m) => m.text.trim() && !inPhoto(m)).sort((a, b) => a.y0 - b.y0);
  const own: Own = { ...OWN, base: {}, layout: side.place ?? 'single', fit: facts.pages === 1, orgFirst: facts.companyFirst };
  const settings: Settings = { ...DEFAULT_SETTINGS, template: 'own', paper: hex(side.paper), format: Math.abs(p.height / p.width - 11 / 8.5) < 0.02 ? 'letter' : 'a4', margin: 12 };

  const heads = marks.filter((m) => headingOf(m.text));
  let split = side.place ? side.at : 0;
  let onLeft = side.place === 'left';
  if (!side.place && heads.length > 2) {
    const lefts = heads.map((m) => m.x0).sort((a, b) => a - b);
    const jump = lefts.map((x, i) => ({ x, gap: i ? x - lefts[i - 1] : 0 })).sort((a, b) => b.gap - a.gap)[0];
    if (jump.gap > p.width * 0.2) {
      split = jump.x - p.width * 0.02;
      onLeft = split < p.width / 2;
      own.layout = onLeft ? 'left' : 'right';
    }
  }
  const two = own.layout !== 'single';
  const isSide = (m: Mark) => two && (onLeft ? m.x0 < split && (m.x0 + m.x1) / 2 < split : m.x0 >= split);
  if (two) {
    settings.side = round(near(((onLeft ? split : p.width - split) / p.width) * 100, 22, 45), 0.5);
    own.sideFill = side.place ? hex(side.color) : '';
  }

  const size0 = median(marks.map((m) => m.y1 - m.y0));
  const parts = fold(facts.name) ? facts.name.split(/\s+/).map(fold) : [];
  const nameMarks = marks.filter((m) => { const words = m.text.trim().split(/\s+/).map(fold).filter(Boolean); return m.y0 < p.height * 0.4 && words.length > 0 && words.every((w) => parts.includes(w)); }).slice(0, 3);
  const named = nameMarks.at(-1);
  const title = marks.filter((m) => facts.title && fold(m.text) === fold(facts.title)).sort((a, b) => (named ? Math.hypot(a.y0 - named.y1, (a.x0 - named.x0) / 2) - Math.hypot(b.y0 - named.y1, (b.x0 - named.x0) / 2) : a.y0 - b.y0))[0] as Mark | undefined;
  const said = facts.contacts.map(fold).filter((c) => c.length > 3);
  const firstHead = (m: Mark) => heads.filter((h) => isSide(h) === isSide(m) && headingOf(h.text) !== 'other').map((h) => h.y0)[0] ?? Infinity;
  const contact = marks.filter((m) => { const t = fold(m.text.replace(/^[^\p{L}\d+]+/u, '')); return t.length > 3 && !nameMarks.includes(m) && !heads.includes(m) && (said.some((c) => t.includes(c)) || /@|linkedin\.com/.test(m.text) || marks.some((u) => /\.\w+\/\S*[-/]$/.test(u.text) && m.y0 > u.y0 && m.y0 - u.y0 < size0 * 2 && Math.abs(m.x0 - u.x0) < size0)) && (m.y0 < firstHead(m) || isSide(m) || /@/.test(m.text)) && m.text.length < 90; });

  const clause = marks.findIndex((m) => /wyrażam zgodę|consent|2016\/679/i.test(m.text));
  const body = marks.filter((m, i) => !heads.includes(m) && !nameMarks.includes(m) && !contact.includes(m) && m !== title && !(headingOf(m.text)) && (clause < 0 || i < clause || isSide(m) !== isSide(marks[clause])));
  const wide = body.filter((m) => !isSide(m) && !/^[^\p{Ll}]+$/u.test(m.text));
  const fitted = fitFont(wide.length >= 3 ? wide : body, measure);
  const drawn = body.map((m) => m.size).filter((s): s is number => Boolean(s));
  const size = drawn.length ? median(drawn) : fitted?.size ?? (settings.size * POINT) / mm;
  const em = size * mm;
  settings.size = round(near(em / POINT, 7.5, 13));
  if (fitted) {
    settings.font = fitted.font;
    settings.headFont = faceFont(most(heads.map((m) => m.face ?? ''))) ?? fitted.font;
    own.spacing = round(near(fitted.spacing, 0, 0.12), 0.005);
  }
  const narrow = body.filter(isSide);
  if (two && fitted && narrow.length > 3) {
    const lines = readable(narrow.filter((m) => !/^\s*- /.test(m.text)), 10);
    if (lines.length > 3) {
      const alone = fitIn(lines, fitted.font, measure);
      own.sideSize = round(near(alone.size / fitted.size, 0.75, 1.2), 0.01);
      own.sideSpacing = round(near(alone.spacing, 0, 0.12), 0.005);
    }
  }
  const pitches = (list: Mark[]) => list.flatMap((m, i) => { const d = i ? m.y0 - list[i - 1].y0 : 0; return d > size * 1.05 && d < size * 2.4 && Math.abs(m.x0 - list[i - 1].x0) < size * 2 ? [d / size] : []; });
  const pitch = pitches(body.filter((m) => !isSide(m)));
  if (pitch.length > 2) settings.leading = round(near(median(pitch, drawn.length ? 0.25 : 0.45), 1.15, 1.8), 0.01);
  const sidePitch = pitches(narrow);
  own.sideLeading = sidePitch.length > 2 ? round(near(median(sidePitch, 0.3) / own.sideSize, 1.15, 1.8), 0.01) : settings.leading;

  const inkOf = (m: Mark, back: Rgb) => {
    let dark: Rgb = back;
    let n = 0;
    let all = 0;
    for (let y = m.y0; y < m.y1; y++) for (let x = m.x0; x < m.x1; x++) { const c = at(p, x, y); all++; if (far(c, back) > 70) n++; if (Math.abs(light(c) - light(back)) > Math.abs(light(dark) - light(back))) dark = c; }
    return { share: all ? n / all : 0, color: dark };
  };
  const backOf = (m: Mark) => flatOf(p, { x: m.x0, y: m.y0 - 2, w: m.x1 - m.x0, h: m.y1 - m.y0 + 4 }, 1).color;
  const colorOf = (list: Mark[], fallback: string) => { const all = list.slice(0, 25).map((m) => inkOf(m, backOf(m)).color); return all.length ? hex([0, 1, 2].map((i) => median(all.map((c) => c[i]))) as Rgb) : fallback; };
  const tall = (m: Mark) => (m.size ?? (m.y1 - m.y0) / (m.text === m.text.toUpperCase() ? CAPS : 0.95)) * mm;
  const spread = (list: Mark[]) => {
    const long = fitted && !list.some((m) => m.size) ? list.filter((m) => m.text.length > 7) : [];
    return long.length ? median(long.map((m) => (m.x1 - m.x0) / (measure(m.text, fitted!.font, 400) + fitted!.spacing * m.text.length))) * mm : median(list.map(tall));
  };
  const stem = (m: Mark) => {
    const back = backOf(m);
    const { color } = inkOf(m, back);
    const full = Math.abs(light(color) - light(back)) || 1;
    const runs: number[] = [];
    for (let y = Math.ceil(m.y0); y < m.y1; y++) {
      let run = 0;
      for (let x = Math.floor(m.x0) - 1; x <= m.x1 + 1; x++) { const v = Math.min(1, Math.abs(light(at(p, x, y)) - light(back)) / full); if (v > 0.12) run += v; else { if (run > 0.4) runs.push(run); run = 0; } }
    }
    return runs.length ? median(runs, 0.2) / ((tall(m) / mm) * CAPS) : 0;
  };
  let plainStem: number | null = null;
  const weight = (m: Mark) => {
    const face = m.face ?? '';
    const number = /wght([0-9a-f]{2,3})0000/i.exec(face);
    if (number) return round(parseInt(number[1], 16), 10);
    if (face) return /black|heavy|extrabold/i.test(face) ? 800 : /semi|demi/i.test(face) ? 600 : /bold/i.test(face) ? 700 : /medium/i.test(face) ? 500 : /light|thin/i.test(face) ? 300 : 400;
    plainStem ??= median(body.filter((x) => x.text.length > 20).slice(0, 12).map(stem), 0.35) || 0.12;
    const share = stem(m) / plainStem;
    return share > 1.42 ? 700 : share > 1.24 ? 600 : share > 1.1 ? 500 : share > 0.8 ? 400 : 300;
  };
  const iconOf = (m: Mark): { x: number; color: Rgb } | null => {
    const back = backOf(m);
    const inked = (x: number) => { for (let y = Math.round(m.y0); y < m.y1; y++) if (far(at(p, x, y), back) > 60) return true; return false; };
    let x = Math.round(m.x0) - 2;
    const stop = m.x0 - size * 2.9;
    while (x > m.x0 - size * 1.2 && !inked(x)) x--;
    const last = x;
    while (x > stop && inked(x)) x--;
    const wide = last - x;
    if (x <= stop || x <= 0 || wide < size * 0.35 || wide > size * 1.7) return null;
    return { x: x + 1, color: inkOf({ ...m, x0: x + 1, x1: last + 1 }, back).color };
  };
  const lean = (m: Mark) => {
    const back = backOf(m);
    const sharp = (by: number) => {
      const sums = new Map<number, number>();
      for (let y = Math.ceil(m.y0); y < m.y1; y++) for (let x = Math.floor(m.x0); x < m.x1; x++) { const v = Math.abs(light(at(p, x, y)) - light(back)); if (v > 30) { const c = Math.round(x - (m.y1 - y) * by); sums.set(c, (sums.get(c) ?? 0) + v); } }
      return [...sums.values()].reduce((n, v) => n + v * v, 0);
    };
    return sharp(0.2) / (sharp(0) || 1);
  };
  let plainLean: number | null = null;
  const slanted = (m: Mark) => {
    if (m.face) return /ital|obli/i.test(m.face);
    plainLean ??= median(body.filter((x) => x.text.length > 12).slice(0, 14).map(lean));
    return lean(m) > plainLean * 1.13;
  };

  settings.text = colorOf(body.filter((m) => !isSide(m)), settings.text);
  own.sideText = colorOf(narrow, settings.text);
  const dated = body.filter((m) => !isSide(m) && isDateLine(m.text) && m.text.replace(/[^\p{L}]/gu, '').length < 14);
  own.dateColor = colorOf(dated, settings.text);
  own.dateItalic = dated.length > 0 && dated.filter(slanted).length > dated.length / 2;
  own.orgColor = colorOf(body.filter((m) => !isSide(m) && facts.orgs.some((o) => o.length > 3 && fold(m.text).startsWith(fold(o)))), settings.text);
  const card = two && !side.place && narrow.length ? findCard(p, narrow[Math.floor(narrow.length / 2)], side.paper) : null;
  if (card) Object.assign(own, { boxX: round(card.x * mm), boxY: round(card.y * mm), boxW: round(card.w * mm), boxH: round(card.h * mm), boxFill: hex(card.color) });

  const mains = marks.filter((m) => !isSide(m) && !nameMarks.includes(m) && m !== title && !contact.includes(m));
  const sides = marks.filter((m) => isSide(m) && !nameMarks.includes(m) && m !== title);
  const mainX = mainRect.x * mm;
  const zero = two && onLeft ? split * mm : 0;
  const end = two && !onLeft ? split * mm : PAGE;
  if (mains.length) {
    own.mainLeft = round(near(median(mains.map((m) => m.x0), 0.1) * mm - zero, 4, 40));
    own.mainRight = round(near(end - median(mains.map((m) => m.x1), 0.97) * mm, 4, 40));
  }
  if (sides.length) {
    const [from, to] = onLeft ? [0, split * mm] : [split * mm, PAGE];
    own.sideLeft = round(near(median(sides.map((m) => m.x0), 0.12) * mm - from, 3, 30));
    own.sideRight = round(near(to - median(sides.map((m) => m.x1), 0.99) * mm, 3, 30));
  }

  if (band) Object.assign(own, { bandX: round(band.x * mm), bandY: round(band.y * mm), bandW: round(band.w * mm), bandH: round(band.h * mm), bandFill: hex(band.color) });
  if (photo) {
    const [w, h] = photo.round ? [Math.max(photo.w, photo.h), Math.max(photo.w, photo.h)] : [photo.w, photo.h];
    Object.assign(own, { photoX: round(photo.x * mm), photoY: round(photo.y * mm), photoW: round(w * mm), photoH: round(h * mm), photoRound: photo.round, photoRadius: round(photo.radius * mm) });
    if (band && photo.x < band.x && photo.x > 3 && far(at(p, photo.x - 3, photo.y + photo.h / 2), band.color) < 14) { own.bandW = round(own.bandX + own.bandW); own.bandX = 0; }
    else if (band && photo.x < band.x && photo.x + photo.w > band.x - 4 / mm) { const right = own.bandX + own.bandW; own.bandX = round(own.photoX + own.photoW / 2); own.bandW = round(right - own.bandX); }
  }

  const nameBase = nameMarks.length ? Math.max(...nameMarks.map((m) => (m.size ? m.y1 - 0.22 * m.size : m.y1))) : 0;
  if (nameMarks.length) {
    const box = { x0: Math.min(...nameMarks.map((m) => m.x0)), x1: Math.max(...nameMarks.map((m) => m.x1)), y0: nameMarks[0].y0 };
    const rows = nameMarks.filter((m, i) => !i || m.y0 > nameMarks[i - 1].y1 - 2).length;
    const height = Math.max(...nameMarks.map(tall));
    own.nameFont = faceFont(nameMarks[0].face) ?? settings.headFont;
    own.nameCaps = nameMarks.every((m) => m.text === m.text.toUpperCase());
    own.nameRows = rows;
    own.nameWeight = Math.min(...nameMarks.map(weight));
    own.nameSize = round(near(height / POINT, 14, 60));
    own.nameColor = colorOf(nameMarks, settings.text);
    const long = [...nameMarks].sort((a, b) => b.text.length - a.text.length)[0];
    const said = measure(long.text, own.nameFont, own.nameWeight) * (height / mm);
    const spare = (long.x1 - long.x0 - said) / Math.max(1, long.text.length - 1) / (height / mm);
    own.nameSpacing = round(near(spare, 0, 0.3), 0.005);
    if (spare < -0.01) own.nameSize = round(near((own.nameSize * (long.x1 - long.x0)) / said, 14, 60));
    const inside = band && box.y0 > band.y && box.y0 < band.y + band.h ? [Math.max(band.x, photo && photo.x < band.x + band.w / 2 ? photo.x + photo.w : 0), band.x + band.w] : [mainRect.x, mainRect.x + mainRect.w];
    const [before, after] = [box.x0 - inside[0], inside[1] - box.x1];
    own.nameAlign = Math.abs(before - after) < p.width * 0.03 && before > p.width * 0.06 ? 'center' : 'left';
    const lead = own.nameSize * POINT * (1.12 - CAPS) * 0.5;
    own.nameX = round(own.nameAlign === 'center' ? inside[0] * mm : box.x0 * mm);
    own.nameW = rows > 1 && own.nameAlign === 'left' ? round((box.x1 - box.x0) * mm * 1.08) : round(near((own.nameAlign === 'center' ? inside[1] - inside[0] : inside[1] - box.x0) * mm - (own.nameAlign === 'center' ? 0 : 4), 30, PAGE));
    own.nameY = round(Math.max(0, (nameMarks[0].size ? (nameMarks[0].y1 - 0.22 * nameMarks[0].size) * mm - own.nameSize * POINT * CAPS : box.y0 * mm) - lead));
  }
  if (title) Object.assign(own, { titleSize: round(near(tall(title) / POINT, 7, 24)), titleColor: colorOf([title], own.nameColor), titleWeight: weight(title), titleItalic: slanted(title), titleGap: round(near(((title.size ? title.y1 - 0.22 * title.size : title.y1) - nameBase) * mm - own.nameSize * POINT * 0.3 - tall(title) * 0.9, 0, 12)) });
  else own.titleColor = own.nameColor;

  if (contact.length) {
    own.contacts = contact.every(isSide) ? 'side' : 'head';
    const top = contact.filter((m) => m.y0 < Math.min(...contact.map((c) => c.y0)) + size * 0.8);
    own.contactRow = contact.some((m) => contact.some((c) => c !== m && Math.abs(c.y0 - m.y0) < size * 0.6)) || (contact.length < 3 && contact.some((m) => m.text.includes('@') && m.text.length > 34));
    const first = top.sort((a, b) => a.x0 - b.x0)[0];
    const icon = iconOf(first);
    settings.icons = Boolean(icon);
    own.iconColor = icon ? hex(icon.color) : colorOf(contact, settings.text);
    own.contactSize = round(near(spread(contact) / em, 0.7, 1.5), 0.01);
    own.contactX = round((icon ? icon.x : Math.min(...contact.map((m) => m.x0))) * mm);
    own.contactY = round(first.y0 * mm - em * own.contactSize * 0.32);
    const rowsOf = new Set(contact.map((m) => Math.round(m.y0 / size))).size;
    const wall = photo && photo.x > first.x0 && first.y0 < photo.y + photo.h ? photo.x * mm - 3 : PAGE - 8;
    const room = own.contactRow && rowsOf > 1 ? Math.max(...contact.map((m) => m.x1)) * mm + em * 1.2 : wall;
    own.contactW = round(near(Math.min(room, wall) - own.contactX, 30, PAGE));
    own.contactColor = colorOf(contact, settings.text);
    const steps = contact.flatMap((m, i) => { const d = i ? m.y0 - contact[i - 1].y0 : 0; return d > size * 0.8 && d < size * 3.2 && !/[-/]$/.test(contact[i - 1].text) ? [(d * mm) / (em * own.contactSize)] : []; });
    if (steps.length) own.contactGap = round(near(median(steps) - (own.contacts === 'side' ? own.sideLeading : settings.leading), 0, 1.5), 0.01);
    own.contactHead = own.contacts === 'side' ? (heads.find((m) => headingOf(m.text) === 'other')?.text ?? '') : '';
  }

  const headSizes = heads.map(tall);
  if (heads.length) {
    own.headSize = round(near(median(headSizes, 0.35) / POINT, 7.5, 26));
    const mainHeads = heads.filter((m) => !isSide(m));
    const sideHeads = heads.filter(isSide);
    own.headWeight = median(heads.map(weight));
    const mark = colorOf(mainHeads.length ? mainHeads : heads, settings.text);
    own.sideHeadColor = colorOf(sideHeads, own.sideText);
    settings.mark = mark;
    const line = (m: Mark, from: number, to: number) => {
      const back = backOf(m);
      const need = (m.x1 - m.x0) * 0.9;
      for (let y = Math.round(from); y < to; y++) { let run = 0; for (let x = Math.round(m.x0 - 4); x < Math.min(p.width, m.x0 + need * 3); x++) { if (far(at(p, x, y), back) > 40) run++; else { if (run > need) break; run = 0; } } if (run > need) return true; }
      return false;
    };
    const tallest = median(heads.map((m) => m.y1 - m.y0));
    const share = (test: (m: Mark) => boolean) => heads.filter(test).length >= heads.length * 0.6;
    const filled = share((m) => far(backOf(m), isSide(m) ? side.color : side.paper) > 20);
    if (filled) { settings.heading = 'block'; settings.accent = hex(backOf(heads[0])); } else settings.heading = share((m) => line(m, m.y1 + 2, m.y1 + tallest * 1.3)) ? 'rule' : share((m) => line(m, m.y0 - tallest * 1.3, m.y0 - 2)) ? 'over'
      : share((m) => { let n = 0; for (let x = m.x0 - tallest * 3; x < m.x0 - 3; x++) if ([-3, -2, -1, 0, 1, 2, 3].some((d) => far(at(p, x, (m.y0 + m.y1) / 2 + d), backOf(m)) > 14)) n++; return n > tallest * 1.2; }) ? 'lines'
      : share((m) => [2, 3, 4, 5, 6, 7, 8, 9, 10].some((d) => { let n = 0; for (let y = m.y0; y < m.y1; y++) if (far(at(p, m.x0 - d, y), backOf(m)) > 60) n++; return n > (m.y1 - m.y0) * 0.85; })) ? 'bar'
      : share((m) => { let best = 0; for (let y = Math.round(m.y1 + 1); y < m.y1 + tallest; y++) { let n = 0; for (let x = m.x0; x < m.x1 + tallest * 4; x++) if (far(at(p, x, y), backOf(m)) > 60) n++; else if (n) break; best = Math.max(best, n); } return best > tallest * 1.2; }) ? 'short' : 'plain';
    if (settings.heading === 'rule' || settings.heading === 'plain') own.headAlign = share((m) => { const [from, to] = isSide(m) ? (onLeft ? [0, split] : [split, p.width]) : two ? (onLeft ? [split, p.width] : [0, split]) : [0, p.width]; return Math.abs(m.x0 - from - (to - m.x1)) < size && m.x0 * mm - from * mm > (isSide(m) ? own.sideLeft : own.mainLeft) + 4; }) ? 'center' : 'left';
    if (!filled) settings.accent = band ? hex(band.color) : side.place ? hex(side.color) : mark;
    const after = heads.flatMap((m) => { const next = marks.find((x) => x.y0 > m.y1 && isSide(x) === isSide(m)); return next ? [((next.y0 - m.y1) * mm) / em] : []; });
    if (after.length) own.headGap = round(near((median(after) - (settings.leading - 0.75) / 2) * em - own.headSize * POINT * (settings.heading === 'rule' ? 0.42 : 0.3), 0.5, 9));
    const before = heads.flatMap((m) => { const all = marks.filter((x) => x.y1 < m.y0 && isSide(x) === isSide(m) && !nameMarks.includes(x) && x !== title); const last = all.at(-1); return last ? [((m.y0 - last.y1) * mm) / em] : []; });
    if (before.length) settings.gap = round(near((median(before) - 0.25) / 1.35, 0.5, 2), 0.05);
  } else if (band || side.place) settings.accent = hex(band ? band.color : side.color);

  const below = (list: Mark[], floor: number) => list.find((m) => m.y0 > floor);
  const floor = (inside: boolean) => Math.max(0, ...[...nameMarks, ...(title ? [title] : []), ...(own.contacts === 'head' ? contact : [])].filter((m) => !side.place || isSide(m) === inside).map((m) => m.y1));
  const headEnd = Math.max(floor(false), band ? band.y + band.h - size : 0);
  const mainFirst = below(mains, headEnd);
  own.mainTop = round(near(mainFirst ? mainFirst.y0 * mm - em * 0.35 : headEnd * mm + 8, 8, pageH * 0.6));
  const sideFloor = Math.max(floor(true), photo && (photo.x + photo.w / 2 < split) === onLeft ? photo.y + photo.h - size : 0);
  const sideFirst = below(own.contacts === 'side' ? sides : sides.filter((m) => !contact.includes(m)), sideFloor);
  if (two) own.sideTop = round(near(sideFirst ? sideFirst.y0 * mm - em * 0.35 : own.mainTop, 5, pageH * 0.6));

  const dates = body.filter((m) => !isSide(m) && isDateLine(m.text));
  if (dates.length) {
    const alone = dates.filter((m) => m.x0 * mm - mainX < own.mainLeft + 12 && !body.some((x) => x !== m && x.x0 > m.x1 && Math.abs(x.y0 - m.y0) < size * 0.8)).length;
    const atRight = dates.filter((m) => m.x1 * mm > end - own.mainRight - 10 && m.x0 > mainRect.x + mainRect.w * 0.45).length;
    own.entry = atRight > dates.length / 2 ? 'right' : alone >= dates.length / 2 ? 'under' : 'left';
  }
  own.points = body.some((m) => /^\s*[-•·●▪*+«]\s/.test(m.text));
  const tags = body.filter((m) => facts.skills.some((s) => fold(s) === fold(m.text)));
  if (tags.length > 1 && tags.filter((m) => { const back = at(p, m.x0 - 3, (m.y0 + m.y1) / 2); return far(back, isSide(m) ? (side.place ? side.color : card?.color ?? side.paper) : side.paper) > 5; }).length > tags.length * 0.6) { settings.tags = 'chips'; own.chipFill = hex(at(p, tags[0].x0 - 3, (tags[0].y0 + tags[0].y1) / 2)); }
  else if (!own.points && marks.some((m) => facts.skills.filter((s) => fold(s).length > 2 && fold(m.text).includes(fold(s))).length > 2)) settings.tags = 'inline';
  const small = marks.filter((m, i) => clause >= 0 && i >= clause && isSide(m) === isSide(marks[clause]) && !facts.contacts.some((c) => m.text.includes(c)));
  if (small.length) Object.assign(own, { clauseColor: colorOf(small, settings.text), clauseItalic: small.filter(slanted).length > small.length / 2, clauseSize: round(near(spread(small) / em, 0.6, 1.1), 0.01) });
  own.base = { ...settings };
  settings.own = own;
  return { settings, photo: photo && { x: photo.x / p.width, y: photo.y / p.height, w: photo.w / p.width, h: photo.h / p.height }, side: heads.filter(isSide).map((m) => headingOf(m.text)!) };
}
