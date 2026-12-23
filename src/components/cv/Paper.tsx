'use client';
/* Shows a sheet at a scale, broken into pages exactly as it prints. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Settings } from '@/lib/model';
import { pageCount, pageSpacers } from '@/lib/paginate';

const MM = 96 / 25.4;
export const pageSize = (format: Settings['format']) => (format === 'letter' ? { width: 215.9 * MM, height: 279.4 * MM } : { width: 210 * MM, height: 297 * MM });

function offsetWithin(element: HTMLElement, root: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== root) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Adds page breaks to a rendered sheet and returns the number of pages. */
export function paginate(root: HTMLElement, format: Settings['format'], marginMm: number): number {
  const { height: page } = pageSize(format);
  root.querySelectorAll<HTMLElement>('[data-pushed]').forEach((el) => {
    el.style.marginTop = '';
    delete el.dataset.pushed;
  });
  root.style.minHeight = '';
  const margin = marginMm * MM;
  // A heading travels with the first block of its section.
  const all = [...root.querySelectorAll<HTMLElement>('[data-block]')].filter((el) => !el.closest('[data-head]'));
  const targets: HTMLElement[] = [];
  const blocks = all.map((el, i) => {
    const section = el.closest<HTMLElement>('.cv-sec');
    const first = section && section.querySelector('[data-block]') === el;
    const target = first ? section : el;
    targets.push(target);
    const top = offsetWithin(target, root);
    // A job title must not be left alone at the foot of a page: it is measured with what follows.
    const last = el.dataset.keep !== undefined ? (all[i + 1] ?? el) : el;
    return { top, height: offsetWithin(last, root) + last.offsetHeight - top, column: Number(el.closest<HTMLElement>('[data-column]')?.dataset.column ?? 0), force: Boolean(first && section.dataset.newPage) };
  });
  pageSpacers(blocks, page, margin, margin).forEach((push, i) => {
    if (!push) return;
    targets[i].style.marginTop = `${parseFloat(getComputedStyle(targets[i]).marginTop) + push}px`;
    targets[i].dataset.pushed = '';
  });
  const pages = pageCount(root.scrollHeight, page);
  root.style.minHeight = `${pages * page - 0.5}px`;
  return pages;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Props = {
  children: React.ReactNode; settings: Settings; zoom?: number | null; onPages?: (pages: number) => void; onScale?: (scale: number) => void;
  /** Changes when the content does. */
  stamp?: unknown; id?: string; overlay?: React.ReactNode;
};
export function Paper({ children, settings, zoom, onPages, onScale, stamp, id, overlay }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<number | null>(null);
  const [pages, setPages] = useState(1);
  const { width, height } = pageSize(settings.format);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => element.clientWidth && setFit(Math.min(1.25, element.clientWidth / width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  useIsoLayoutEffect(() => {
    const root = sheet.current;
    if (!root) return;
    let alive = true;
    const run = () => {
      if (!alive || !root.offsetWidth) return;
      const next = paginate(root, settings.format, settings.margin);
      setPages(next);
      onPages?.(next);
    };
    run();
    void document.fonts?.ready.then(run);
    return () => { alive = false; };
  }, [stamp, settings, fit === null, onPages]);

  const scale = zoom ?? fit ?? 0.5;
  useEffect(() => { onScale?.(scale); }, [scale, onScale]);

  return (
    <div ref={frame} className="paper-frame" style={{ visibility: fit === null ? 'hidden' : undefined }}>
      <div className="paper-size" style={{ width: width * scale, height: height * scale * pages }}>
        <div ref={sheet} id={id} className={`sheet${settings.format === 'letter' ? ' is-letter-size' : ''}`} style={{ transform: `scale(${scale})`, '--m': `${settings.margin}mm` } as React.CSSProperties}>
          {children}
          {Array.from({ length: pages - 1 }, (_, i) => <span key={i} aria-hidden="true" className="sheet-gap" style={{ top: height * (i + 1) }} />)}
          {settings.numbers && pages > 1 && Array.from({ length: pages }, (_, i) => <span key={`n${i}`} aria-hidden="true" className="sheet-num" style={{ top: height * (i + 1) - 30 }}>{i + 1} / {pages}</span>)}
        </div>
      </div>
      {overlay}
    </div>
  );
}
