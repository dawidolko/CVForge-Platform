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
 * readContact: Fields that can be recognised from raw text without guessing.
 * looksLikeName: The name is normally the first thing on a CV: two or three capitalised words with no digits.
 * pdf.js often returns a whole page as a single run of text, so we look both at the opening lines and at the
 * first words overall, and give up rather than filling the field with a heading.
 */

import type { Contact } from '@/lib/model';
import { pdfLines } from '@/lib/pdfLines';
import { openOcr } from '@/lib/ocr';

const PDFJS_URL = '/vendor/pdfjs/pdf.min.mjs';
const WORKER_URL = '/vendor/pdfjs/pdf.worker.min.mjs';
const WASM_URL = '/vendor/pdfjs/';
const SCAN_PAGES = 4;
const SCAN_WIDTH = 2480;
const LITTLE_TEXT = 20;

type PdfTextItem = { str?: string; transform?: number[]; width?: number };
type PdfPage = {
  getTextContent: () => Promise<{ items: PdfTextItem[] }>;
  getViewport: (o: { scale: number }) => { width: number; height: number };
  render: (o: { canvas: HTMLCanvasElement; viewport: object }) => { promise: Promise<void> };
  view: number[];
};
type PdfDocument = { numPages: number; getPage: (n: number) => Promise<PdfPage> };
type PdfLib = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: ArrayBuffer; wasmUrl: string }) => { promise: Promise<PdfDocument> };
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

async function readPictures(document: PdfDocument, onScan: OnScan): Promise<string[]> {
  const count = Math.min(document.numPages, SCAN_PAGES);
  let done = 0;
  onScan(0);
  const ocr = await openOcr((share) => onScan((done + share) / count));
  const canvas = window.document.createElement('canvas');
  const pages: string[] = [];
  try {
    for (; done < count; done++) {
      const page = await document.getPage(done + 1);
      const viewport = page.getViewport({ scale: SCAN_WIDTH / page.getViewport({ scale: 1 }).width });
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvas, viewport }).promise;
      pages.push(await ocr.read(canvas));
    }
  } finally {
    canvas.width = 0;
    await ocr.close();
  }
  return pages;
}

export async function readPdf(file: File, onScan: OnScan = () => {}): Promise<PdfImport> {
  const lib = await loadPdfLib();
  const document = await lib.getDocument({ data: await file.arrayBuffer(), wasmUrl: WASM_URL }).promise;

  let pages: string[] = [];
  for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    const content = await page.getTextContent();

    pages.push(
      pdfLines(
        content.items.map((item) => ({ str: item.str ?? '', x: item.transform?.[4] ?? 0, y: Math.round(item.transform?.[5] ?? 0), width: item.width ?? 0 })),
        page.view[2],
      ).join('\n'),
    );
  }

  const scanned = pages.join('').trim().length < LITTLE_TEXT;
  if (scanned) pages = await readPictures(document, onScan).catch(() => []);

  const text = pages
    .join('\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  return { text, contact: readContact(text, lines), scanned };
}
