'use client';
/* Shows a sheet scaled to its container, paginated into A4 pages exactly as it prints. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { pageCount, pageSpacers } from '@/lib/paginate';

export const PAGE_WIDTH = (210 * 96) / 25.4;
export const PAGE_HEIGHT = (297 * 96) / 25.4;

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
export function paginate(root: HTMLElement): number {
  const moved = root.querySelectorAll<HTMLElement>('[data-pushed]');
  moved.forEach((el) => {
    el.style.marginTop = '';
    delete el.dataset.pushed;
  });
  root.style.minHeight = '';
  const margin = (PAGE_HEIGHT * 13) / 297;
  // A heading travels with the first block of its section.
  const targets: HTMLElement[] = [];
  const all = [...root.querySelectorAll<HTMLElement>('[data-block]')];
  const blocks = all.map((el, i) => {
    const section = el.closest<HTMLElement>('.cv-sec');
    const first = section && section.querySelector('[data-block]') === el;
    const target = first ? section : el;
    targets.push(target);
    const top = offsetWithin(target, root);
    // A job title must not be left alone at the foot of a page: it is measured with what follows.
    const last = el.dataset.keep !== undefined ? (all[i + 1] ?? el) : el;
    return {
      top,
      height: offsetWithin(last, root) + last.offsetHeight - top,
      column: Number(el.closest<HTMLElement>('[data-column]')?.dataset.column ?? 0),
    };
  });
  pageSpacers(blocks, PAGE_HEIGHT, margin, margin).forEach((push, i) => {
    if (!push) return;
    const el = targets[i];
    el.style.marginTop = `${parseFloat(getComputedStyle(el).marginTop) + push}px`;
    el.dataset.pushed = '';
  });
  const pages = pageCount(root.scrollHeight, PAGE_HEIGHT);
  root.style.minHeight = `${pages * 297}mm`;
  return pages;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Paper({
  children,
  zoom,
  onPages,
  onScale,
  className = '',
}: {
  children: React.ReactNode;
  zoom?: number | null;
  onPages?: (pages: number) => void;
  onScale?: (scale: number) => void;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<number | null>(null);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => element.clientWidth && setFit(Math.min(1.25, element.clientWidth / PAGE_WIDTH));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useIsoLayoutEffect(() => {
    const root = sheet.current;
    if (!root) return;
    let alive = true;
    const run = () => {
      if (!alive || !root.offsetWidth) return;
      const next = paginate(root);
      setPages(next);
      onPages?.(next);
    };
    run();
    void document.fonts?.ready.then(run);
    return () => {
      alive = false;
    };
  }, [children, fit, onPages]);

  const scale = zoom ?? fit ?? 0.5;
  useEffect(() => {
    onScale?.(scale);
  }, [scale, onScale]);

  return (
    <div ref={frame} className={`paper-frame ${className}`} style={{ visibility: fit === null ? 'hidden' : undefined }}>
      <div className="paper-size" style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale * pages }}>
        <div ref={sheet} className="sheet" style={{ transform: `scale(${scale})` }}>
          {children}
          {Array.from({ length: pages - 1 }, (_, i) => (
            <span key={i} aria-hidden="true" className="sheet-page-break" style={{ top: PAGE_HEIGHT * (i + 1) }} />
          ))}
        </div>
      </div>
    </div>
  );
}
