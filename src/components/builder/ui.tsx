'use client';
/* Small shared controls of the builder: icons, fields, the dialog and drag-or-keyboard sorting. */
import { useEffect, useRef, useState } from 'react';

const PATHS = {
  undo: 'M8 6 4 10l4 4M4 10h8a4 4 0 0 1 0 8h-2',
  redo: 'm12 6 4 4-4 4m4-4H8a4 4 0 0 0 0 8h2',
  up: 'm5 12 5-5 5 5',
  down: 'm5 8 5 5 5-5',
  trash: 'M4 6h12M8 6V4h4v2m-6 0 1 11h6l1-11',
  eye: 'M2 10c4-7 12-7 16 0-4 7-12 7-16 0Zm8 2.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  eyeOff: 'M3 3l14 14M5 6.5C3.8 7.4 2.8 8.600 2 10c3 5.200 7.800 6.200 11.500 4.500M9 4.6c3.6-.4 7 1.4 9 5.400-.5.900-1 1.600-1.700 2.300',
  grip: 'M7 5h.01M13 5h.01M7 10h.01M13 10h.01M7 15h.01M13 15h.01',
  plus: 'M10 4v12M4 10h12',
  pen: 'M4 16l1-4 8-8 3 3-8 8-4 1Z',
  sheet: 'M5 2h7l4 4v12H5V2Zm3 7h5m-5 3h5m-5 3h3',
  robot: 'M5 7h10v9H5zM10 7V4m-2.500 7h.01m4.99 0h.01M8 13.500h4M2.500 10v3m15-3v3',
  design: 'M10 2a8 8 0 1 0 0 16c1.500 0 2-1 1.500-2-.6-1.2.200-2.500 1.500-2.500h2c2 0 3-1.500 3-3.500-.2-4.600-3.8-8-8-8ZM6 10h.01M8 6h.01M13 6h.01',
  out: 'M10 13V3m-4 4 4-4 4 4M4 13v4h12v-4',
  more: 'M4 10h.01M10 10h.01M16 10h.01',
};

export function Icon({ name, className = 'size-5' }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={name === 'grip' || name === 'more' ? 2.8 : 1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function IconButton({ icon, label, ...rest }: { icon: keyof typeof PATHS; label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={`btn btn-sm btn-icon ${rest.className ?? ''}`}>
      <Icon name={icon} className="size-4" />
    </button>
  );
}

export function Field({ id, label, value, onChange, area, rows = 4, type = 'text', ...rest }: {
  id: string; label: string; value: string; onChange: (value: string) => void; area?: boolean; rows?: number; type?: string;
} & { autoComplete?: string; placeholder?: string; disabled?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {area ? (
        <textarea id={id} rows={rows} className="field" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      ) : (
        <input id={id} type={type} className="field" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      )}
    </div>
  );
}

/** A modal dialog on the native element, so focus is trapped and Escape closes it. */
export function Dialog({ title, onClose, children, closeLabel }: { title: string; onClose: () => void; children: React.ReactNode; closeLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="card m-auto max-h-[88dvh] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto p-5 text-ink-2 backdrop:bg-black/60">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="h-display text-3xl">{title}</h2>
        <button type="button" className="btn btn-sm" onClick={onClose}>{closeLabel}</button>
      </div>
      {children}
    </dialog>
  );
}

/*
 * Reordering by pointer (mouse and touch) from a handle, or with the arrow keys on the same handle.
 * HTML drag and drop does not work on touch screens, so pointer events are used.
 */
export function Sortable<T>({ items, keyOf, onMove, label, render, className = '' }: {
  items: T[];
  keyOf: (item: T) => string;
  onMove: (from: number, to: number) => void;
  label: (item: T) => string;
  render: (item: T, index: number, handle: React.ReactNode) => React.ReactNode;
  className?: string;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  function pointerMove(event: React.PointerEvent, from: number) {
    if (dragging === null || !list.current) return;
    const rows = [...list.current.children] as HTMLElement[];
    const to = rows.findIndex((row, i) => {
      const r = row.getBoundingClientRect();
      const middle = r.top + r.height / 2;
      return i < from ? event.clientY < middle : i > from ? event.clientY > middle && (i === rows.length - 1 || event.clientY < rows[i + 1].getBoundingClientRect().top + rows[i + 1].offsetHeight / 2) : false;
    });
    if (to >= 0 && to !== from) onMove(from, to);
  }

  return (
    <ul ref={list} className={className}>
      {items.map((item, index) => {
        const key = keyOf(item);
        const handle = (
          <button
            type="button"
            className="btn btn-sm btn-icon !border-transparent !bg-transparent cursor-grab touch-none"
            aria-label={label(item)}
            title={label(item)}
            data-handle={key}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(key);
            }}
            onPointerMove={(e) => pointerMove(e, index)}
            onPointerUp={() => setDragging(null)}
            onPointerCancel={() => setDragging(null)}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
              if (!step) return;
              e.preventDefault();
              onMove(index, index + step);
              // Moving the row in the DOM drops focus; put it back.
              requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-handle="${key}"]`)?.focus());
            }}
          >
            <Icon name="grip" className="size-4" />
          </button>
        );
        return (
          <li key={key} className={dragging === key ? 'relative z-10 opacity-80 outline outline-2 outline-saffron' : ''}>
            {render(item, index, handle)}
          </li>
        );
      })}
    </ul>
  );
}
