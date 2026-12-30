/*
 * Reads the text of a CV that is only a picture: a scan, or a file saved with "Flatten PDF" in a design program.
 * Tesseract runs in a worker on this device; its core and the Polish and English models come from this site and only
 * when such a file is opened.
 *
 * splitPage: The engine joins two columns that stand on different backgrounds into one line. The first reading only
 * shows where words are; when a strip without words divides the page, each column is read again on its own. Words that
 * cross the strip at the top are a heading over both columns and form a third part.
 * tidyLine: What the engine makes of an icon, a bullet or an underline.
 * pageText: A line the engine is unsure of is left out, because textures and photographs give those; a row of whole words
 * or an e-mail address is kept with less certainty. The tallest lines
 * at the top are the name, often set in two rows.
 * bar: A capital I that stands alone comes out as a vertical bar.
 * withMissed: Now and then the second reading skips a line that the first one had.
 * ocrMark: The place of a line without the icon or bullet in front of it, for lib/look.ts.
 * polish: The Polish model now and then reads "ó" as "é".
 */
export type Box = { x0: number; y0: number; x1: number; y1: number };
export type OcrWord = { text: string; confidence: number; bbox: Box };
export type OcrLine = OcrWord & { words: OcrWord[] };
export type Area = { left: number; top: number; width: number; height: number };

type OcrPage = { data: { blocks: { paragraphs: { lines: OcrLine[] }[] }[] | null } };
type OcrWorker = { recognize: (image: HTMLCanvasElement, options: { rectangle?: Area }, output: object) => Promise<OcrPage>; setParameters: (p: Record<string, string>) => Promise<unknown>; terminate: () => Promise<unknown> };
type OcrLib = { default: { createWorker: (langs: string[], oem: number, options: object) => Promise<OcrWorker> } };

const HOME = '/vendor/tesseract';
const LSTM_ONLY = 1;
const AUTO_LAYOUT = '3';
const ONE_COLUMN = '4';
const SURE = 60;
const READABLE = /[\p{L}\d]{2}/u;

const solid = (w: OcrWord) => w.confidence >= SURE && READABLE.test(w.text);

export function splitPage(lines: OcrLine[], width: number, height: number): Area[] {
  const words = lines.flatMap((l) => l.words).filter((w) => w.confidence >= SURE && /[\p{L}\d]/u.test(w.text)).map((w) => w.bbox);
  const tops = words.filter((w) => w.y1 < height * 0.3);
  const step = width / 200;
  let best: { x: number; cost: number; size: number } | null = null;
  let run: { x: number; cost: number } | null = null;
  for (let x = width * 0.22; x <= width * 0.78; x += step) {
    const cross = words.filter((w) => w.x0 < x && w.x1 > x);
    const high = cross.filter((w) => tops.includes(w));
    const head = high.length ? Math.max(...high.map((w) => w.y1)) : 0;
    const below = words.filter((w) => w.y0 >= head);
    const left = below.filter((w) => w.x1 <= x).length;
    const right = below.filter((w) => w.x0 >= x).length;
    const crossing = cross.length - high.length;
    const open = left >= 8 && right >= 8 && crossing <= words.length * 0.01;
    if (!open) { run = null; continue; }
    const cost = crossing * 4 + high.length;
    if (!run || run.cost !== cost) run = { x, cost };
    const size = x - run.x;
    if (size >= width * 0.012 && (!best || cost < best.cost || (cost === best.cost && size > best.size))) best = { x: run.x + size / 2, cost, size };
  }
  if (!best) return [];
  const at = Math.round(best.x);
  const over = tops.filter((w) => w.x0 < at && w.x1 > at);
  const head = over.length ? Math.round(Math.max(...over.map((w) => w.y1)) + height * 0.012) : 0;
  const start = over.length ? Math.max(0, Math.round(Math.min(...over.map((w) => w.x0)) - width * 0.015)) : 0;
  return [
    ...(head ? [{ left: start, top: 0, width: width - start, height: head }] : []),
    { left: 0, top: head, width: at, height: height - head },
    { left: at, top: head, width: width - at, height: height - head },
  ];
}

export function tidyLine(text: string): string {
  return text.replace(/_+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^(?:[•●▪·*»«>¢©®°+]{1,2}|e)\s+(?=\S)/u, '- ')
    .replace(/^\S{1,2}(?:\s\S{1,2})?\s+(?=[\w.+-]+@|\+\d|(?:ul|al|os|pl)\.)/u, '')
    .replace(/^[^\p{L}\d+"„(-]+/u, '')
    .replace(/\s+[-–—|~\\]$/u, '').trim();
}

export function ocrMark(l: OcrLine): { text: string; x0: number; y0: number; x1: number; y1: number } | null {
  const text = tidyLine(l.text);
  const clean = text.replace(/^- /, '');
  const from = l.words.findIndex((w) => w.text.length > 1 && clean.startsWith(w.text.replace(/_+$/, '').slice(0, 6)));
  const words = l.words.slice(Math.max(0, from)).filter((w) => w.confidence > 40);
  if (!READABLE.test(clean) || !words.length) return null;
  const start = text.startsWith('- ') ? l.words[0] : words[0];
  return { text, x0: start.bbox.x0, x1: Math.max(...words.map((w) => w.bbox.x1)), y0: Math.min(...words.map((w) => w.bbox.y0)), y1: Math.max(...words.map((w) => w.bbox.y1)) };
}

const kept = (l: OcrLine) => /\w@\w+[\w-]*\.\w/.test(l.text) || (READABLE.test(l.text) && l.confidence >= (/(?:\p{L}{3,}[\s,.]+){4}/u.test(l.text) ? SURE - 25 : SURE));
const height = (l: OcrLine) => l.bbox.y1 - l.bbox.y0;
const nameCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase()) : s);
const bar = (s: string) => (/[@\d]|www|http/i.test(s) ? s : s.replace(/(^|\s)\|(?=\s\p{Ll})/gu, '$1I').replace(/(?<=\p{Lu} )\|(?= \p{Lu}{2})/gu, 'I'));
const polish = (s: string) => ((s.match(/[ąęłśżźćń]/gi) ?? []).length > 4 ? s.replace(/(?<=\p{Ll})é(?=\p{Ll})/gu, 'ó') : s);

export function pageText(parts: OcrLine[][], pageHeight: number): string {
  const lines = parts.flat().filter(kept);
  const middle = lines.map(height).sort((a, b) => a - b)[Math.floor(lines.length / 2)] ?? 0;
  const top = lines.filter((l) => l.bbox.y1 < pageHeight * 0.3 && height(l) > middle * 1.4 && !/[\d@]/.test(l.text));
  const tallest = Math.max(0, ...top.map(height));
  const tall = top.filter((l) => height(l) > tallest * 0.75);
  const nameOf = (l: OcrLine) => l.words.filter((w) => solid(w) && /^\p{Lu}[\p{L}'’-]+$/u.test(w.text)).map((w) => w.text).join(' ');
  const name = tall.slice(0, 3).map(nameOf).filter(Boolean).join(' ');
  const named = /^\S+(?: \S+){1,3}$/.test(name);
  const rest = lines.filter((l) => !named || !tall.slice(0, 3).includes(l)).map((l) => tidyLine(bar(l.text.trim())));
  return polish([...(named ? [nameCase(name)] : []), ...rest].filter((l) => READABLE.test(l)).join('\n'));
}

export function withMissed(column: OcrLine[], whole: OcrLine[], area: Area): OcrLine[] {
  const middleOf = (b: Box) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
  const missed = whole.filter((l) => {
    const [x, y] = middleOf(l.bbox);
    const inside = x > area.left && x < area.left + area.width && y > area.top && y < area.top + area.height && l.bbox.x0 >= area.left && l.bbox.x1 <= area.left + area.width;
    return inside && !column.some((c) => c.bbox.y0 < y && c.bbox.y1 > y);
  });
  return [...column, ...missed].sort((a, b) => a.bbox.y0 - b.bbox.y0);
}

export async function openOcr(onProgress: (share: number) => void) {
  const { default: lib } = (await import(/* webpackIgnore: true */ `${HOME}/tesseract.esm.min.js`)) as unknown as OcrLib;
  let base = 0;
  let share = 0.4;
  const worker = await lib.createWorker(['pol', 'eng'], LSTM_ONLY, {
    workerPath: `${HOME}/worker.min.js`, corePath: HOME, langPath: HOME, workerBlobURL: false, cacheMethod: 'none',
    logger: (m: { status: string; progress: number }) => { if (m.status === 'recognizing text') onProgress(base + m.progress * share); },
  });
  const look = async (canvas: HTMLCanvasElement, rectangle?: Area): Promise<OcrLine[]> => {
    await worker.setParameters({ tessedit_pageseg_mode: rectangle ? ONE_COLUMN : AUTO_LAYOUT });
    const { data } = await worker.recognize(canvas, rectangle ? { rectangle } : {}, { blocks: true, text: false });
    return (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines));
  };
  return {
    async read(canvas: HTMLCanvasElement): Promise<{ text: string; lines: OcrLine[] }> {
      base = 0; share = 0.4;
      const whole = await look(canvas);
      const areas = splitPage(whole, canvas.width, canvas.height);
      const parts: OcrLine[][] = [];
      for (const area of areas) {
        base = 0.4 + (0.6 * parts.length) / areas.length;
        share = 0.6 / areas.length;
        parts.push(withMissed(await look(canvas, area), whole, area));
      }
      if (!parts.length) parts.push(whole.sort((a, b) => a.bbox.y0 - b.bbox.y0));
      return { text: pageText(parts, canvas.height), lines: parts.flat().filter(kept) };
    },
    close: () => worker.terminate(),
  };
}
