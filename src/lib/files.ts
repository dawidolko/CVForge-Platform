/* File names, downloads, the picture of a page and turning a photo into a small JPEG without metadata.
   cleanPhoto: Decodes a picture and draws it again, which drops EXIF, GPS and everything else that is not
   pixels.
   drawPhoto: Draws the chosen crop. x and y move the picture by a share of the frame, from -1 to 1.
   sheetPng: The first pages of the printed sheet as a PNG, with the fonts it uses built in. */
import type { Photo } from './model';
import { adjust, type Tone } from './photo';

export function fileName(fullName: string): string {
  const base = fullName.replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
  return base ? `cv-${base}` : 'cv';
}
export function download(content: BlobPart, name: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function cleanPhoto(file: Blob, max = 1100): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.86);
  } finally { URL.revokeObjectURL(url); }
}
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => { const img = new Image(); img.onload = () => ok(img); img.onerror = () => no(new Error('image')); img.src = src; });
}
export async function photoBytes(src: string): Promise<Uint8Array> {
  const img = await loadImage(src);
  const canvas = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
  canvas.getContext('2d')!.drawImage(img, 0, 0);
  return Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.9).split(',')[1]), (c) => c.charCodeAt(0));
}
export const PHOTO_RATIO = { circle: 1, rounded: 1, square: 1, portrait: 45 / 35, oval: 45 / 35, arch: 45 / 35 } as const;
export function drawPhoto(canvas: HTMLCanvasElement, img: HTMLImageElement, p: Pick<Photo, 'zoom' | 'x' | 'y' | 'rotate'> & Tone, width: number, ratio: number): void {
  canvas.width = width;
  canvas.height = Math.round(width * ratio);
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, canvas.width, canvas.height);
  const turned = p.rotate % 180 !== 0;
  const [w, h] = turned ? [img.naturalHeight, img.naturalWidth] : [img.naturalWidth, img.naturalHeight];
  const k = Math.max(canvas.width / w, canvas.height / h) * p.zoom;
  const slack = [(w * k - canvas.width) / 2, (h * k - canvas.height) / 2];
  g.translate(canvas.width / 2 + p.x * slack[0], canvas.height / 2 + p.y * slack[1]);
  g.rotate((p.rotate * Math.PI) / 180);
  g.drawImage(img, (-img.naturalWidth * k) / 2, (-img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
  const pixels = g.getImageData(0, 0, canvas.width, canvas.height);
  adjust(pixels.data, p);
  g.putImageData(pixels, 0, 0);
}

export async function sheetPng(sheet: HTMLElement, width: number, height: number): Promise<Blob> {
  const clone = sheet.cloneNode(true) as HTMLElement;
  clone.style.transform = 'none';
  clone.querySelectorAll('.sheet-gap').forEach((n) => n.remove());
  const used = new Set([...sheet.querySelectorAll('.cv, .cv-name')].flatMap((n) => getComputedStyle(n).fontFamily.split(',').map((f) => f.trim().replace(/['"]/g, ''))));
  const rules = [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } });
  const asData = async (url: string) => { const blob = await (await fetch(url)).blob(); return new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(blob); }); };
  const fonts = await Promise.all(rules.filter((r): r is CSSFontFaceRule => r instanceof CSSFontFaceRule && used.has(r.style.getPropertyValue('font-family').replace(/['"]/g, '')) && r.cssText.includes('url(')).map(async (r) => {
    const url = r.cssText.match(/url\("?([^")]+)"?\)/)![1];
    return r.cssText.replace(/url\("?[^")]+"?\)/, `url(${await asData(new URL(url, location.href).href)})`);
  }));
  const flat = (list: CSSRule[]): string[] => list.flatMap((r) => ('cssRules' in r && !(r instanceof CSSStyleRule) && !(r instanceof CSSKeyframesRule) && !(r instanceof CSSMediaRule) ? flat([...(r as CSSGroupingRule).cssRules]) : r instanceof CSSStyleRule && /\.cv|\.sheet/.test(r.selectorText) ? [r.cssText] : []));
  for (const img of clone.querySelectorAll('img')) if (!img.src.startsWith('data:')) img.src = await asData(img.src);
  const css = `${fonts.join('\n')}\n${flat(rules).join('\n')}\n*{box-sizing:border-box}img,svg{vertical-align:middle}`;
  const holder = document.createElementNS('http://www.w3.org/1999/xhtml', 'div');
  holder.append(Object.assign(document.createElement('style'), { textContent: css }), clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(holder)}</foreignObject></svg>`;
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  const canvas = Object.assign(document.createElement('canvas'), { width: width * 2, height: height * 2 });
  canvas.getContext('2d')!.drawImage(img, 0, 0);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png'));
}
