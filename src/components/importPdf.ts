/*
 * Reading an existing CV out of a PDF.
 *
 * Starting from a blank form when you already have a CV is the slowest part of
 * any builder. This pulls the text out of a PDF so it can be copied across, and
 * fills in the fields that can be recognised without guessing: e-mail, phone,
 * links and the name printed at the top.
 *
 * Sections are recognised separately in lib/parseCv.ts and always shown for review.
 *
 * pdf.js is copied into public/ at build time and loaded only when somebody
 * actually imports a PDF, so it never weighs down the first visit and the site
 * talks to no third party.
 */

import type { Contact } from '@/lib/model';
import { pdfLines } from '@/lib/pdfLines';

const PDFJS_URL = '/vendor/pdfjs/pdf.min.mjs';
const WORKER_URL = '/vendor/pdfjs/pdf.worker.min.mjs';

type PdfTextItem = { str?: string; transform?: number[]; width?: number };
type PdfPage = { getTextContent: () => Promise<{ items: PdfTextItem[] }>; view: number[] };
type PdfDocument = { numPages: number; getPage: (n: number) => Promise<PdfPage> };
type PdfLib = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: ArrayBuffer }) => { promise: Promise<PdfDocument> };
};

let pdfLib: PdfLib | null = null;

async function loadPdfLib(): Promise<PdfLib> {
  if (pdfLib) return pdfLib;
  const loaded = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ PDFJS_URL)) as unknown as PdfLib;
  loaded.GlobalWorkerOptions.workerSrc = WORKER_URL;
  pdfLib = loaded;
  return loaded;
}

export type PdfImport = {
  text: string;
  contact: Partial<Contact>;
};

/** Fields that can be recognised from raw text without guessing. */
function readContact(text: string, lines: string[]): Partial<Contact> {
  const contact: Partial<Contact> = {};

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]{2,}/)?.[0];
  if (email) contact.email = email;

  // Phone numbers are written a dozen ways; this covers the common ones.
  const phone = text.match(/(?:\+\d{1,3}[\s-]?)?(?:\d[\s-]?){9,11}/)?.[0]?.trim();
  if (phone && phone.replace(/\D/g, '').length >= 9) contact.phone = phone;

  const linkedin = text.match(/(?:linkedin\.com\/in\/)[\w-]+/i)?.[0];
  if (linkedin) contact.linkedin = linkedin;

  const github = text.match(/(?:github\.com\/)[\w-]+/i)?.[0];
  if (github) contact.github = github;

  /*
   * The name is normally the first thing on a CV: two or three capitalised
   * words with no digits. pdf.js often returns a whole page as a single run of
   * text, so we look both at the opening lines and at the first words overall,
   * and give up rather than filling the field with a heading.
   */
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

export async function readPdf(file: File): Promise<PdfImport> {
  const lib = await loadPdfLib();
  const document = await lib.getDocument({ data: await file.arrayBuffer() }).promise;

  const pages: string[] = [];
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

  const text = pages
    .join('\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);

  return { text, contact: readContact(text, lines) };
}
