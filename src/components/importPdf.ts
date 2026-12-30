/*
 * Reading an existing CV out of a PDF.
 *
 * Starting from a blank form when you already have a CV is the slowest part of
 * any builder. This pulls the text out of a PDF so it can be copied across, and
 * fills in the fields that can be recognised without guessing: e-mail, phone,
 * links and the name printed at the top.
 *
 * A page without any text is a picture of a CV: it is drawn and read by lib/ocr.ts, and the result is marked as scanned.
 *
 * Sections are recognised separately in lib/parseCv.ts and always shown for review.
 *
 * pdf.js is copied into public/ at build time and loaded only when somebody
 * actually imports a PDF, so it never weighs down the first visit and the site
 * talks to no third party.
 * page: The first page as drawn, for lib/look.ts: its pixels, the places of its lines, the width of a text in our fonts and
 * a way to cut the photo out of it. The drawing is let go with free().
 * faceOf: The name of a font inside the file is known only after the page has been drawn.
 * readContact: Fields that can be recognised from raw text without guessing.
 * looksLikeName: The name is normally the first thing on a CV: two or three capitalised words with no digits.
 * pdf.js often returns a whole page as a single run of text, so we look both at the opening lines and at the
 * first words overall, and give up rather than filling the field with a heading.
 */

import { FONT_IDS, FONTS, type Contact, type FontId } from '@/lib/model';
import type { Mark, Measure, Pixels, Rect } from '@/lib/look';
import { pdfLines } from '@/lib/pdfLines';
import { ocrMark, openOcr, type OcrLine } from '@/lib/ocr';

const PDFJS_URL = '/vendor/pdfjs/pdf.min.mjs';
const WORKER_URL = '/vendor/pdfjs/pdf.worker.min.mjs';
const WASM_URL = '/vendor/pdfjs/';
const SCAN_PAGES = 4;
const SCAN_WIDTH = 2480;
const LITTLE_TEXT = 20;
const DRAW_WIDTH = 1654;
const LOOK_WIDTH = 900;
const PHOTO_WIDTH = 720;

type PdfTextItem = { str?: string; transform?: number[]; width?: number; fontName?: string };
type PdfPage = {
  getTextContent: () => Promise<{ items: PdfTextItem[]; styles?: Record<string, { fontFamily?: string }> }>;
  getViewport: (o: { scale: number }) => { width: number; height: number };
  render: (o: { canvas: HTMLCanvasElement; viewport: object }) => { promise: Promise<void> };
  view: number[];
  commonObjs: { has: (id: string) => boolean; get: (id: string) => { name?: string } | null };
};
type PdfDocument = { numPages: number; getPage: (n: number) => Promise<PdfPage> };
type PdfLib = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: ArrayBuffer; wasmUrl: string; fontExtraProperties: boolean }) => { promise: Promise<PdfDocument> };
};

let pdfLib: PdfLib | null = null;

async function loadPdfLib(): Promise<PdfLib> {
  if (pdfLib) return pdfLib;
  const loaded = (await import(/* webpackIgnore: true */ PDFJS_URL)) as unknown as PdfLib;
  loaded.GlobalWorkerOptions.workerSrc = WORKER_URL;
  pdfLib = loaded;
  return loaded;
}

export type PdfImport = {
  text: string;
  contact: Partial<Contact>;
  scanned: boolean;
  pages: number;
  page: { pixels: Pixels; marks: Mark[]; measure: Measure; cut: (r: Rect) => string; free: () => void } | null;
};

/* Told while a picture is being read: the share that is done, from 0 to 1. */
export type OnScan = (done: number) => void;

function readContact(text: string, lines: string[]): Partial<Contact> {
  const contact: Partial<Contact> = {};

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]{2,}/)?.[0];
  if (email) contact.email = email;

  const phone = text.match(/(?:\+\d{1,3}[\s-]?)?(?:\d[\s-]?){9,11}/)?.[0]?.trim();
  if (phone && phone.replace(/\D/g, '').length >= 9) contact.phone = phone;

  const linkedin = text.match(/(?:linkedin\.com\/in\/)[\w-]+/i)?.[0];
  if (linkedin) contact.linkedin = linkedin;

  const github = text.match(/(?:github\.com\/)[\w-]+/i)?.[0];
  if (github) contact.github = github;

  const looksLikeName = (words: string[]) =>
    words.length >= 2 &&
    words.length <= 4 &&
    words.every((word) => /^\p{Lu}[\p{L}'-]{1,}$/u.test(word));

  for (const line of lines.slice(0, 6)) {
    if (!line || line.length > 60 || /[@\d]/.test(line)) continue;
    const words = line.split(/\s+/);
    if (looksLikeName(words)) {
      contact.fullName = line;
      break;
    }
  }

  return contact;
}

async function draw(page: PdfPage, canvas: HTMLCanvasElement, width: number) {
  const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  await page.render({ canvas, viewport }).promise;
}

function textMarks(items: PdfTextItem[], styles: Record<string, { fontFamily?: string }>, { view, commonObjs }: PdfPage): Mark[] {
  const faceOf = (id = '') => (commonObjs.has(id) && commonObjs.get(id)?.name?.replace(/^[A-Z]{6}\+/, '')) || '';
  const k = LOOK_WIDTH / (view[2] - view[0]);
  const parts = items.filter((i) => i.str?.trim() && i.transform).map((i) => {
    const [a, b, , , x, y] = i.transform!;
    const size = Math.hypot(a, b) * k;
    const base = (view[3] - y) * k;
    return { text: i.str!, x0: (x - view[0]) * k, x1: (x - view[0] + (i.width ?? 0)) * k, y0: base - size * 0.74, y1: base + size * 0.22, size, serif: styles[i.fontName ?? '']?.fontFamily === 'serif', face: faceOf(i.fontName) };
  }).sort((a, b) => a.y1 - b.y1 || a.x0 - b.x0);
  const lines: (typeof parts) = [];
  for (const p of parts) {
    const row = lines.find((l) => Math.abs(l.y1 - p.y1) < 3 && p.x0 - l.x1 < p.size * 0.9 && p.x0 >= l.x0 - 1);
    if (row) { row.text += (p.x0 - row.x1 > p.size * 0.07 && !row.text.endsWith(' ') ? ' ' : '') + p.text; row.x1 = Math.max(row.x1, p.x1); row.y0 = Math.min(row.y0, p.y0); row.size = Math.max(row.size, p.size); }
    else lines.push({ ...p });
  }
  return lines;
}

async function lookOf(canvas: HTMLCanvasElement, marks: Mark[]): Promise<PdfImport['page']> {
  const small = Object.assign(window.document.createElement('canvas'), { width: LOOK_WIDTH, height: Math.round((canvas.height / canvas.width) * LOOK_WIDTH) });
  const pen = small.getContext('2d', { willReadFrequently: true })!;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(canvas, 0, 0, small.width, small.height);
  const { data, width, height } = pen.getImageData(0, 0, small.width, small.height);
  await Promise.all(FONT_IDS.flatMap((id) => [400, 700].map((w) => window.document.fonts.load(`${w} 40px '${FONTS[id][0]}'`, 'aąłż').catch(() => []))));
  const measure: Measure = (text: string, font: FontId, weight: number) => { pen.font = `${weight} 100px '${FONTS[font][0]}'`; return pen.measureText(text).width / 100; };
  const cut = (r: Rect) => {
    const [x, y, w, h] = [r.x * canvas.width, r.y * canvas.height, r.w * canvas.width, r.h * canvas.height];
    const k = Math.min(1, PHOTO_WIDTH / w);
    const out = Object.assign(window.document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
    out.getContext('2d')!.drawImage(canvas, x, y, w, h, 0, 0, out.width, out.height);
    return out.toDataURL('image/jpeg', 0.9);
  };
  return { pixels: { data, width, height }, marks, measure, cut, free: () => { canvas.width = 0; small.width = 0; } };
}

type Pictures = { pages: string[]; first: { canvas: HTMLCanvasElement; lines: OcrLine[] } | null };
async function readPictures(document: PdfDocument, onScan: OnScan): Promise<Pictures> {
  const count = Math.min(document.numPages, SCAN_PAGES);
  let done = 0;
  onScan(0);
  const ocr = await openOcr((share) => onScan((done + share) / count));
  let canvas = window.document.createElement('canvas');
  const pages: string[] = [];
  let first: Pictures['first'] = null;
  try {
    for (; done < count; done++) {
      await draw(await document.getPage(done + 1), canvas, SCAN_WIDTH);
      const { text, lines } = await ocr.read(canvas);
      pages.push(text);
      if (!first) {
        first = { canvas, lines };
        canvas = window.document.createElement('canvas');
      }
    }
  } finally {
    canvas.width = 0;
    await ocr.close();
  }
  return { pages, first };
}

export async function readPdf(file: File, onScan: OnScan = () => {}): Promise<PdfImport> {
  const lib = await loadPdfLib();
  const document = await lib.getDocument({ data: await file.arrayBuffer(), wasmUrl: WASM_URL, fontExtraProperties: true }).promise;

  let pages: string[] = [];
  let marks: Mark[] = [];
  let first: { page: PdfPage; items: PdfTextItem[]; styles: Record<string, { fontFamily?: string }> } | null = null;
  for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    const content = await page.getTextContent();
    if (number === 1) first = { page, items: content.items, styles: content.styles ?? {} };

    pages.push(
      pdfLines(
        content.items.map((item) => ({ str: item.str ?? '', x: item.transform?.[4] ?? 0, y: item.transform?.[5] ?? 0, width: item.width ?? 0, size: Math.hypot(item.transform?.[0] ?? 0, item.transform?.[1] ?? 0), font: item.fontName })),
        page.view[2],
      ).join('\n'),
    );
  }

  const scanned = pages.join('').trim().length < LITTLE_TEXT;
  let canvas = window.document.createElement('canvas');
  if (scanned) {
    const read = await readPictures(document, onScan).catch((): Pictures => ({ pages: [], first: null }));
    pages = read.pages;
    if (read.first) {
      canvas = read.first.canvas;
      const k = LOOK_WIDTH / canvas.width;
      marks = read.first.lines.flatMap((l) => { const m = ocrMark(l); return m ? [{ text: m.text, x0: m.x0 * k, x1: m.x1 * k, y0: m.y0 * k, y1: m.y1 * k }] : []; });
    }
  } else if (first) {
    const { page, items, styles } = first as { page: PdfPage; items: PdfTextItem[]; styles: Record<string, { fontFamily?: string }> };
    await draw(page, canvas, DRAW_WIDTH).then(() => { marks = textMarks(items, styles, page); }).catch(() => {});
  }

  const text = pages
    .join('\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  const page = marks.length ? await lookOf(canvas, marks).catch(() => null) : null;
  return { text, contact: readContact(text, lines), scanned, pages: document.numPages, page };
}
