'use client';
/* The one set of controls used in the whole interface. Sizes and states are in globals.css. */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from './icons';

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { icon?: IconName; kind?: 'plain' | 'primary' | 'quiet' | 'danger'; size?: 32 | 36 | 40 | 44; on?: boolean; loading?: boolean };
export function Button({ icon, kind = 'plain', size = 36, on, loading, className = '', children, ...rest }: BtnProps) {
  return (
    <button type="button" className={`btn s${size} ${kind} ${on ? 'on' : ''} ${loading ? 'loading' : ''} ${children ? '' : 'icon'} ${className}`} aria-busy={loading || undefined} disabled={loading || rest.disabled} {...rest}>
      {(loading || icon) && <Icon name={loading ? 'refresh' : icon!} />}{children}
    </button>
  );
}
/** A button with only an icon; its label is also the tooltip. */
export function IconButton({ label, end, ...rest }: Omit<BtnProps, 'children'> & { icon: IconName; label: string; end?: boolean }) {
  return <Button {...rest} aria-label={label} data-tip={label} data-tip-end={end || undefined} />;
}

/** Keeps a popup beside its button and inside the window. */
function useAnchor(open: boolean, anchor: React.RefObject<HTMLElement | null>, pop: React.RefObject<HTMLElement | null>, matchWidth: boolean) {
  useLayoutEffect(() => {
    if (!open || !anchor.current || !pop.current) return;
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      const p = pop.current;
      if (!a || !p) return;
      if (matchWidth) p.style.setProperty('min-width', `${a.width}px`);
      const { offsetWidth: w, offsetHeight: h } = p;
      const below = a.bottom + 6 + h <= innerHeight || a.top < h + 12;
      p.style.setProperty('top', `${Math.max(8, below ? Math.min(a.bottom + 6, innerHeight - h - 8) : a.top - h - 6)}px`);
      p.style.setProperty('left', `${Math.max(8, Math.min(a.left, innerWidth - w - 8))}px`);
    };
    place();
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place, true); };
  }, [open, anchor, pop, matchWidth]);
}
function useOutside(open: boolean, refs: React.RefObject<HTMLElement | null>[], close: () => void) {
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !refs.some((r) => r.current?.contains(e.target as Node)) && close();
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  });
}

export type Option<T extends string> = { value: T; label: string; style?: React.CSSProperties; group?: string };
export function Select<T extends string>({ label, value, options, onChange, hideLabel }: { label: string; value: T; options: Option<T>[]; onChange: (v: T) => void; hideLabel?: boolean }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  /** Where the pointer lies; a list opening under a still pointer must not steal the choice from the keyboard. */
  const rest = useRef('');
  useAnchor(open, button, pop, true);
  useOutside(open, [button, pop], () => setOpen(false));
  useEffect(() => { if (open) pop.current?.children[act]?.scrollIntoView({ block: 'nearest' }); }, [open, act]);
  const show = () => { rest.current = ''; setAct(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true); };
  const choose = (i: number) => { setOpen(false); if (options[i]) onChange(options[i].value); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') return setOpen(false);
    if (e.key === 'Escape') { if (open) { e.stopPropagation(); e.preventDefault(); setOpen(false); } return; }
    if (e.key.length === 1 && e.key !== ' ') {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : '') + e.key.toLowerCase(), at: now };
      const found = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (found >= 0) { if (open) setAct(found); else onChange(options[found].value); }
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    if (!open) return show();
    if (e.key === 'Enter' || e.key === ' ') return choose(act);
    setAct((a) => (e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : Math.min(options.length - 1, Math.max(0, a + (e.key === 'ArrowDown' ? 1 : -1)))));
  };
  const now = options.find((o) => o.value === value);
  return (
    <div className="field">
      <span id={`${id}l`} className={hideLabel ? 'sr-only' : 'lab'}>{label}</span>
      <button ref={button} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}p`} aria-labelledby={`${id}l ${id}v`} aria-activedescendant={open ? `${id}o${act}` : undefined}
        className="input selectbtn" onClick={() => (open ? setOpen(false) : show())} onKeyDown={key}>
        <span id={`${id}v`} style={now?.style}>{now?.label}</span><Icon name="down" />
      </button>
      {open && (
        <ul ref={pop} id={`${id}p`} role="listbox" aria-labelledby={`${id}l`} className="pop">
          {options.map((o, i) => (
            <li key={o.value} id={`${id}o${i}`} role="option" aria-selected={o.value === value} className={`opt ${i === act ? 'act' : ''} ${o.value === value ? 'sel' : ''}`} style={{ ...o.style, cursor: 'pointer' }}
              onPointerMove={(e) => { const at = `${e.clientX},${e.clientY}`; if (rest.current && rest.current !== at) setAct(i); rest.current = at; }} onClick={() => choose(i)}>{o.label}{o.value === value && <Icon name="check" className="tick" />}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export type Item = { label: string; icon?: IconName; hint?: string; danger?: boolean; href?: string; external?: boolean; disabled?: boolean; onPick?: () => void } | 'sep' | { group: string };
export function Menu({ label, items, button, end }: { label: string; items: Item[]; end?: boolean; button: (props: { ref: React.Ref<HTMLButtonElement>; onClick: () => void; 'aria-haspopup': 'menu'; 'aria-expanded': boolean }) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  useAnchor(open, anchor, pop, false);
  useOutside(open, [anchor, pop], () => setOpen(false));
  useEffect(() => { if (open) pop.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus(); }, [open]);
  const close = () => { setOpen(false); anchor.current?.focus(); };
  const key = (e: React.KeyboardEvent) => {
    const all = [...pop.current!.querySelectorAll<HTMLElement>('[role=menuitem]:not(:disabled)')];
    const i = all.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus(); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); all[e.key === 'Home' ? 0 : all.length - 1]?.focus(); }
  };
  return (
    <>
      {button({ ref: anchor, onClick: () => setOpen((v) => !v), 'aria-haspopup': 'menu', 'aria-expanded': open })}
      {open && (
        <div ref={pop} role="menu" aria-label={label} className="pop" style={{ minWidth: 224, maxWidth: 'calc(100vw - 16px)', maxHeight: 'min(80vh, 640px)' }} onKeyDown={key} data-end={end || undefined}>
          {items.map((it, i) => it === 'sep' ? <div key={i} className="optsep" role="separator" /> : 'group' in it ? <div key={i} className="optgroup">{it.group}</div>
            : it.href ? <a key={i} role="menuitem" className="opt" href={it.href} {...(it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{it.icon && <Icon name={it.icon} />}<span>{it.label}{it.hint && <small>{it.hint}</small>}</span></a>
            : <button key={i} type="button" role="menuitem" disabled={it.disabled} className={`opt ${it.danger ? 'danger' : ''}`} style={it.disabled ? { opacity: 0.45 } : undefined} onClick={() => { close(); it.onPick?.(); }}>{it.icon && <Icon name={it.icon} />}<span>{it.label}{it.hint && <small>{it.hint}</small>}</span></button>)}
        </div>
      )}
    </>
  );
}

type FieldProps = { label: string; hint?: string; error?: string; hideLabel?: boolean };
export function Field({ label, hint, error, hideLabel, value, onChange, list, ...rest }: FieldProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'list'> & { value: string; onChange: (v: string) => void; list?: string[] }) {
  const id = useId();
  const help = error || hint;
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'lab'}>{label}</label>
      <input id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={help ? `${id}h` : undefined} list={list && `${id}d`} autoComplete="off" {...rest} />
      {list && <datalist id={`${id}d`}>{list.map((o) => <option key={o} value={o} />)}</datalist>}
      {help && <span id={`${id}h`} className={error ? 'err' : 'hint'}>{help}</span>}
    </div>
  );
}
export function Area({ label, hint, error, hideLabel, value, onChange, ...rest }: FieldProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> & { value: string; onChange: (v: string) => void }) {
  const id = useId();
  const help = error || hint;
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'lab'}>{label}</label>
      <textarea id={id} className="input" rows={4} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={help ? `${id}h` : undefined} {...rest} />
      {help && <span id={`${id}h`} className={error ? 'err' : 'hint'}>{help}</span>}
    </div>
  );
}
export const Switch = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="switch"><span>{label}</span><input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /></label>
);
export const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{label}</span></label>
);

/** Arrow keys inside a group of radios or tabs. */
function roving(e: React.KeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[role=radio],[role=tab]')];
  const next = all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length];
  next?.focus();
  next?.click();
}
export function Segmented<T extends string>({ label, value, options, onChange, tabs, hideLabel }: { label: string; value: T; options: { value: T; label: string; icon?: IconName }[]; onChange: (v: T) => void; tabs?: boolean; hideLabel?: boolean }) {
  return (
    <div className="field">
      {!tabs && !hideLabel && <span className="lab">{label}</span>}
      <div className={tabs ? 'tabs' : 'seg'} role={tabs ? 'tablist' : 'radiogroup'} aria-label={label} onKeyDown={roving}>
        {options.map((o) => <button key={o.value} type="button" role={tabs ? 'tab' : 'radio'} {...(tabs ? { 'aria-selected': o.value === value } : { 'aria-checked': o.value === value })} tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>{o.icon && <Icon name={o.icon} />}{o.label}</button>)}
      </div>
    </div>
  );
}
export function Slider({ label, value, min, max, step, onChange, unit = '' }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; unit?: string }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => { const n = Number((draft ?? '').replace(',', '.')); if (draft !== null && Number.isFinite(n) && draft.trim()) onChange(Math.min(max, Math.max(min, n))); setDraft(null); };
  return (
    <div className="slider">
      <label htmlFor={id} className="lab">{label}{unit && <span style={{ color: 'var(--ink-2)', fontWeight: 400 }}> ({unit})</span>}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} style={{ '--p': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />
      <input className="input" inputMode="decimal" aria-label={`${label}, ${unit || '#'}`} value={draft ?? (Math.round(value * 100) / 100).toLocaleString(document.documentElement.lang === 'pl' ? 'pl' : 'en')} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
    </div>
  );
}
export function Swatches({ label, value, options, onChange, custom }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; custom?: string }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <div className="field">
      <span className="lab">{label}</span>
      <div className="swatches" role="radiogroup" aria-label={label} onKeyDown={roving}>
        {options.map((o) => <button key={o.value} type="button" role="radio" aria-checked={o.value === value.toLowerCase()} aria-label={o.label} title={o.label} tabIndex={o.value === value.toLowerCase() || (!options.some((x) => x.value === value.toLowerCase()) && o === options[0]) ? 0 : -1} className="swatch" style={{ '--sw': o.value } as React.CSSProperties} onClick={() => onChange(o.value)} />)}
      </div>
      {custom && (
        <div style={{ display: 'grid', gridTemplateColumns: '44px 1fr', gap: 8 }}>
          <input type="color" className="input" style={{ padding: 4 }} aria-label={custom} value={value} onChange={(e) => onChange(e.target.value)} />
          <input className="input" aria-label={`${custom} (HEX)`} value={text ?? value} spellCheck={false} onChange={(e) => { setText(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value.toLowerCase()); }} onBlur={() => setText(null)} />
        </div>
      )}
    </div>
  );
}

export function Dialog({ title, onClose, children, footer, width, closeLabel }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; width?: number; closeLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) { d.showModal(); if (!d.querySelector('[autofocus]')) d.querySelector('h2')?.focus(); }
  }, []);
  return (
    <dialog ref={ref} className="dlg" aria-labelledby={id} style={width ? ({ '--w': `${width}px` } as React.CSSProperties) : undefined} onCancel={(e) => { e.preventDefault(); onClose(); }} onPointerDown={(e) => e.target === ref.current && onClose()}>
      <header><h2 id={id} tabIndex={-1}>{title}</h2><IconButton icon="close" kind="quiet" label={closeLabel} end onClick={onClose} /></header>
      <div className="body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </dialog>
  );
}

export type ToastState = { text: string; action?: string; run?: () => void } | null;
export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef(0);
  const show = useCallback((next: ToastState) => {
    clearTimeout(timer.current);
    setToast(next);
    timer.current = window.setTimeout(() => setToast(null), next?.action ? 7000 : 3500);
  }, []);
  const node = <div role="status" aria-live="polite">{toast && <div className="toast"><span>{toast.text}</span>{toast.action && <button type="button" onClick={() => { toast.run?.(); setToast(null); }}>{toast.action}</button>}</div>}</div>;
  return { show, node };
}
