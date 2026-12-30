/* Tightens a sheet until it takes one page, on the live sheet itself, so the result is what the person sees.
   fitPage: A sheet drawn after an imported file is tightened column by column: only the one that runs over gives up line
   height and space, the text size goes last. */
import type { Own, Settings } from '@/lib/model';
import { paginate } from '../cv/Paper';

const tidy = (x: number) => Math.round(x * 100) / 100;

export function fitPage(root: HTMLElement, settings: Settings): { pages: number; before: number; change: Partial<Settings> } {
  const cv = root.querySelector<HTMLElement>('.cv')!;
  let s = settings;
  const before = paginate(root, s.format, s.margin);
  let pages = before;
  for (let i = 0; i < 60 && pages > 1; i++) {
    if (s.own && s.template === 'own') {
      const own: Own = { ...s.own };
      if (root.querySelector('[data-column="1"][data-pushed], [data-column="1"] [data-pushed]')) {
        if (own.sideLeading > 1.2) own.sideLeading -= 0.02;
        else if (own.sideSize > 0.8) own.sideSize -= 0.01;
      }
      if (root.querySelector('[data-column="0"] [data-pushed]')) {
        if (s.leading > 1.25) s = { ...s, leading: s.leading - 0.02 };
        else if (s.size > 8) s = { ...s, size: s.size - 0.1 };
      }
      if (own.headGap > 1.2) own.headGap -= 0.15;
      if (s.gap > 0.6) s = { ...s, gap: s.gap - 0.03 };
      if (s.margin > 8) s = { ...s, margin: s.margin - 0.5 };
      s = { ...s, own };
      for (const [k, v] of [['--o-sideLeading', own.sideLeading], ['--o-sideSize', own.sideSize], ['--o-headGap', `${own.headGap}mm`]] as const) cv.style.setProperty(k, String(v));
    } else {
      if (s.gap > 0.6) s = { ...s, gap: s.gap - 0.06 };
      if (s.margin > 11) s = { ...s, margin: s.margin - 0.5 };
      if (s.leading > 1.27) s = { ...s, leading: s.leading - 0.02 };
      if (i > 4 && s.size > 8.6) s = { ...s, size: s.size - 0.15 };
    }
    for (const [k, v] of [['--gap', s.gap], ['--m', `${s.margin}mm`], ['--leading', s.leading], ['--size', `${s.size}pt`]] as const) cv.style.setProperty(k, String(v));
    pages = paginate(root, s.format, s.margin);
  }
  const own = s.own && { ...s.own, sideLeading: tidy(s.own.sideLeading), sideSize: tidy(s.own.sideSize), headGap: tidy(s.own.headGap), fit: false };
  return { pages, before, change: { gap: tidy(s.gap), margin: tidy(s.margin), leading: tidy(s.leading), size: tidy(s.size), own } };
}
