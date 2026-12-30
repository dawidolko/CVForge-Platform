/* Light and colour of a photo, worked out on the pixels so that every browser gives the same picture.
   Only light and colour change; the face itself is never touched.
   adjust: brightness, contrast around the middle grey, warmth from blue to yellow, then colour strength.
   levels: Reads the darkest and the brightest hundredth of the picture and proposes values that use the whole range. */
import type { Photo } from './model';

export type Tone = Pick<Photo, 'brightness' | 'contrast' | 'warmth' | 'saturation'>;
export const NEUTRAL: Tone = { brightness: 1, contrast: 1, warmth: 0, saturation: 1 };
export const LOOKS: { id: string; en: string; pl: string; tone: Tone }[] = [
  { id: 'original', en: 'Original', pl: 'Oryginał', tone: NEUTRAL },
  { id: 'clear', en: 'Clear', pl: 'Wyraźne', tone: { brightness: 1.05, contrast: 1.12, warmth: 0, saturation: 1.04 } },
  { id: 'bright', en: 'Bright', pl: 'Jasne', tone: { brightness: 1.16, contrast: 1.02, warmth: 0.02, saturation: 1 } },
  { id: 'warm', en: 'Warm', pl: 'Ciepłe', tone: { brightness: 1.04, contrast: 1.04, warmth: 0.32, saturation: 1.02 } },
  { id: 'cool', en: 'Cool', pl: 'Chłodne', tone: { brightness: 1.04, contrast: 1.05, warmth: -0.3, saturation: 0.95 } },
  { id: 'muted', en: 'Muted', pl: 'Stonowane', tone: { brightness: 1.05, contrast: 0.95, warmth: 0.05, saturation: 0.6 } },
  { id: 'mono', en: 'Black and white', pl: 'Czarno-białe', tone: { brightness: 1.04, contrast: 1.08, warmth: 0, saturation: 0 } },
  { id: 'monostrong', en: 'Strong black and white', pl: 'Mocne czarno-białe', tone: { brightness: 1.06, contrast: 1.35, warmth: 0, saturation: 0 } },
];
export const sameTone = (a: Tone, b: Tone) => (Object.keys(NEUTRAL) as (keyof Tone)[]).every((k) => Math.abs(a[k] - b[k]) < 0.005);

export function adjust(data: Uint8ClampedArray, tone: Tone): void {
  if (sameTone(tone, NEUTRAL)) return;
  const { brightness: b, contrast: c, warmth: w, saturation: s } = tone;
  const curve = (gain: number) => Uint8ClampedArray.from({ length: 256 }, (_, v) => (v * b * gain - 128) * c + 128);
  const [red, green, blue] = [curve(1 + w * 0.16), curve(1 + w * 0.03), curve(1 - w * 0.2)];
  for (let i = 0; i < data.length; i += 4) {
    const r = red[data[i]], g = green[data[i + 1]], l = blue[data[i + 2]];
    const grey = 0.2126 * r + 0.7152 * g + 0.0722 * l;
    data[i] = grey + (r - grey) * s;
    data[i + 1] = grey + (g - grey) * s;
    data[i + 2] = grey + (l - grey) * s;
  }
}

export function levels(data: Uint8ClampedArray): Tone {
  const count = new Uint32Array(256);
  let sum = 0;
  const n = data.length / 4;
  for (let i = 0; i < data.length; i += 4) { const v = Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]); count[v]++; sum += v; }
  const at = (share: number) => { let seen = 0; for (let v = 0; v < 256; v++) { seen += count[v]; if (seen >= n * share) return v; } return 255; };
  const spread = Math.max(40, at(0.99) - at(0.01));
  const clamp = (v: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, v)) * 100) / 100;
  return { ...NEUTRAL, contrast: clamp(225 / spread, 1, 1.25), brightness: clamp(132 / Math.max(1, sum / n), 0.88, 1.3) };
}
