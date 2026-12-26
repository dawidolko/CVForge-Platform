'use client';
/* The sheet in the middle: selecting, the toolbar over what is under the pointer, dragging with an insertion line and marks of the check.
   slotsFor: Every place the dragged thing may land, measured once when the drag starts.
   text: After the click, not on focus: a sheet that grows under the finger would send the click elsewhere. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ContactKey, Resume } from '@/lib/model';
import { BULLETED, SHAPE } from '@/lib/model';
import { LABELS, sectionTitle } from '@/lib/labels';
import { addAfter, duplicate, findEntry, hide, nudge, placeBullet, placeContact, placeEntry, placeSection, remove, type Target } from '@/lib/ops';
import { templateInfo } from '@/lib/templates';
import { Paper } from '../cv/Paper';
import { Sheet } from '../cv/Sheet';
import { Icon, type IconName } from '../ui/icons';
import { useEditor } from './context';
import { EditableText } from './Editable';

export type Mark = { path: string; text?: string; level: 'bad' | 'warn' | 'look' };
type Box = { x: number; y: number; w: number; h: number };
type Slot = { box: Box; drop: (r: Resume) => Resume };

const targetOf = (el: Element | null): Target | null => {
  const hit = el?.closest<HTMLElement>('[data-bullet],[data-contact],[data-photo],[data-entry],[data-clause],[data-sec],[data-head]');
  if (!hit) return null;
  const d = hit.dataset;
  if (d.bullet !== undefined) return { type: 'bullet', id: d.owner!, index: Number(d.bullet) };
  if (d.contact) return { type: 'contact', id: d.contact as ContactKey };
  if (d.photo !== undefined) return { type: 'photo' };
  if (d.entry) return { type: 'entry', id: d.entry };
  if (d.clause !== undefined) return { type: 'clause' };
  if (d.sec) return { type: 'section', id: d.sec };
  return { type: 'header' };
};
const selector = (t: Target) => t.type === 'bullet' ? `[data-owner="${t.id}"][data-bullet="${t.index}"]` : t.type === 'contact' ? `[data-contact="${t.id}"]` : t.type === 'photo' ? '[data-photo]'
  : t.type === 'entry' ? `[data-entry="${t.id}"]` : t.type === 'section' ? `[data-sec="${t.id}"]` : t.type === 'clause' ? '[data-clause]' : '[data-head]';
export const sameTarget = (a: Target | null, b: Target | null) => JSON.stringify(a) === JSON.stringify(b);

export function targetName(r: Resume, t: Target, lang: 'pl' | 'en', tr: (en: string, pl: string) => string): string {
  if (t.type === 'section') { const s = r.sections.find((x) => x.id === t.id); return s ? sectionTitle(s, lang) : ''; }
  if (t.type === 'entry') { const f = findEntry(r, t.id); return f?.entry.title || f?.entry.org || tr('Entry', 'Wpis'); }
  if (t.type === 'contact') return LABELS[lang].fields[t.id];
  return { bullet: tr('Point', 'Punkt'), photo: tr('Photo', 'Zdjęcie'), header: tr('Header', 'Nagłówek'), clause: tr('Consent clause', 'Klauzula') }[t.type];
}

export function Canvas({ zoom, onPages, onScale, marks, readOnly, onType }: { zoom: number | null; onPages: (n: number) => void; onScale: (n: number) => void; marks?: Mark[]; readOnly?: boolean; onType?: (el: HTMLElement) => void }) {
  const ed = useEditor();
  const { doc, t } = ed;
  const { resume, settings } = doc;
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Target | null>(null);
  const [typing, setTyping] = useState(false);
  const [tick, setTick] = useState(0);
  const [drag, setDrag] = useState<{ target: Target; slot: Slot | null; x: number; y: number } | null>(null);
  const [frames, setFrames] = useState<{ hover: Box | null; selected: Box | null; marks: (Box & { level: string })[] }>({ hover: null, selected: null, marks: [] });
  const [edge, setEdge] = useState<{ x: number; y: number; h: number; page: number; sign: 1 | -1 } | null>(null);

  const boxOf = useCallback((el: Element | DOMRect): Box => {
    const o = root.current!.getBoundingClientRect();
    const r = el instanceof DOMRect ? el : el.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  }, []);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const find = (x: Target | null) => { const n = x && el.querySelector(selector(x)); return n ? boxOf(n) : null; };
    const spots = (marks ?? []).flatMap((m) => {
      const n = el.querySelector(`[data-path="${CSS.escape(m.path)}"]`) ?? el.querySelector(m.path.startsWith('s:') ? `[data-sec="${m.path.split(':')[1]}"]` : m.path.startsWith('e:') ? `[data-entry="${m.path.split(':')[1]}"]` : '[data-head]');
      if (!n) return [];
      if (m.text) {
        const walker = document.createTreeWalker(n, 4);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const at = (node.nodeValue ?? '').toLowerCase().indexOf(m.text.toLowerCase());
          if (at < 0) continue;
          const r = document.createRange();
          r.setStart(node, at);
          r.setEnd(node, at + m.text.length);
          return [...r.getClientRects()].map((c) => ({ ...boxOf(c), level: m.level }));
        }
      }
      return [{ ...boxOf(n), level: m.level }];
    });
    const side = el.querySelector('[data-column="1"]');
    const page = el.querySelector('.cv');
    const sb = side && boxOf(side);
    const pb = page && boxOf(page);
    const onLeft = templateInfo(settings.template).layout === 'left';
    const line = sb && pb ? { x: onLeft ? sb.x + sb.w : sb.x, y: sb.y, h: Math.min(sb.h, pb.y + pb.h - sb.y), page: pb.w, sign: (onLeft ? 1 : -1) as 1 | -1 } : null;
    setEdge((old) => (JSON.stringify(old) === JSON.stringify(line) ? old : line));
    const next = { hover: find(hover), selected: find(ed.selected), marks: spots };
    setFrames((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
  }, [hover, ed.selected, resume, settings, marks, tick, boxOf]);
  useEffect(() => {
    const again = () => setTick((n) => n + 1);
    const o = new ResizeObserver(again);
    o.observe(root.current!);
    void document.fonts?.ready.then(again);
    return () => o.disconnect();
  }, []);
  useEffect(() => { const id = requestAnimationFrame(() => setTick((n) => n + 1)); return () => cancelAnimationFrame(id); }, [resume, settings, zoom]);

  const slotsFor = (x: Target): Slot[] => {
    const el = root.current!;
    const all = (q: string, from: ParentNode = el) => [...from.querySelectorAll<HTMLElement>(q)];
    const line = (b: Box, end: boolean, across: boolean): Box => across ? { x: b.x + (end ? b.w + 2 : -4), y: b.y, w: 3, h: b.h } : { x: b.x, y: b.y + (end ? b.h + 3 : -5), w: b.w, h: 3 };
    if (x.type === 'section') return all('[data-column]').flatMap((column) => {
      const col = column.dataset.column === '1' ? 'side' as const : 'main' as const;
      const two = templateInfo(settings.template).layout !== 'single';
      const secs = all('[data-sec]', column);
      const slots = secs.map((s): Slot => ({ box: line(boxOf(s), false, false), drop: (r) => placeSection(r, x.id, s.dataset.sec!, two ? col : undefined) }));
      const last = secs.at(-1);
      const order = resume.sections.map((s) => s.id);
      const after = last ? order[order.indexOf(last.dataset.sec!) + 1] ?? null : null;
      const b = boxOf(last ?? column);
      slots.push({ box: last ? line(b, true, false) : { ...b, h: 3 }, drop: (r) => placeSection(r, x.id, after === x.id ? order[order.indexOf(after) + 1] ?? null : after, two ? col : undefined) });
      return slots;
    });
    if (x.type === 'entry') {
      const shape = SHAPE[findEntry(resume, x.id)!.section.kind];
      return all(`[data-sec][data-shape="${shape}"]`).flatMap((sec) => {
        const across = shape !== 'timeline' && all('[data-entry]', sec).some((e, i, l) => i > 0 && Math.abs(e.offsetTop - l[i - 1].offsetTop) < 4);
        const items = all('[data-entry]', sec);
        const slots = items.map((e): Slot => ({ box: line(boxOf(e), false, across), drop: (r) => placeEntry(r, x.id, sec.dataset.sec!, e.dataset.entry!) }));
        slots.push({ box: line(boxOf(items.at(-1) ?? sec), true, across && items.length > 0), drop: (r) => placeEntry(r, x.id, sec.dataset.sec!, null) });
        return slots;
      });
    }
    if (x.type === 'bullet') return all('.cv-bullets').flatMap((ul) => {
      const items = all('[data-bullet]', ul);
      const owner = items[0].dataset.owner!;
      return [...items.map((li, i): Slot => ({ box: line(boxOf(li), false, false), drop: (r) => placeBullet(r, x.id, x.index, owner, i) })),
        { box: line(boxOf(items.at(-1)!), true, false), drop: (r: Resume) => placeBullet(r, x.id, x.index, owner, items.length) }];
    });
    if (x.type === 'contact') {
      const items = all('[data-contact]');
      const across = items.some((e, i) => i > 0 && Math.abs(e.offsetTop - items[i - 1].offsetTop) < 4);
      return [...items.map((e): Slot => ({ box: line(boxOf(e), false, across), drop: (r) => placeContact(r, x.id, e.dataset.contact as ContactKey) })),
        { box: line(boxOf(items.at(-1)!), true, across), drop: (r: Resume) => placeContact(r, x.id, null) }];
    }
    if (x.type === 'photo') {
      const put = (place: 'left' | 'right' | 'side') => (r: Resume): Resume => ({ ...r, photo: { ...r.photo, place } });
      const head = el.querySelector('[data-head]');
      const side = el.querySelector('[data-column="1"]');
      const h = head && boxOf(head);
      return [...(h ? [{ box: { ...h, w: 4 }, drop: put('left') }, { box: { ...h, x: h.x + h.w - 4, w: 4 }, drop: put('right') }] : []), ...(side ? [{ box: { ...boxOf(side), h: 4 }, drop: put('side') }] : [])];
    }
    return [];
  };
  const startDrag = (e: React.PointerEvent, x: Target) => {
    if (e.button) return;
    e.preventDefault();
    const slots = slotsFor(x);
    const start = { x: e.clientX, y: e.clientY };
    let slot: Slot | null = null;
    let live = false;
    const scroller = root.current!.closest<HTMLElement>('[data-scroll]')!;
    const move = (ev: PointerEvent) => {
      if (!live && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5) return;
      live = true;
      const s = scroller.getBoundingClientRect();
      if (ev.clientY < s.top + 50) scroller.scrollBy(0, -14);
      if (ev.clientY > s.bottom - 50) scroller.scrollBy(0, 14);
      const o = root.current!.getBoundingClientRect();
      const px = ev.clientX - o.left;
      const py = ev.clientY - o.top;
      const far = ({ box: b }: Slot) => Math.hypot(Math.max(b.x - px, 0, px - b.x - b.w) * 1.4, Math.max(b.y - py, 0, py - b.y - b.h));
      slot = slots.reduce<Slot | null>((best, one) => (!best || far(one) < far(best) ? one : best), null);
      setDrag({ target: x, slot, x: px, y: py });
    };
    const stop = (ev: Event) => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', stop);
      removeEventListener('pointercancel', stop);
      removeEventListener('keydown', cancel, true);
      setDrag(null);
      const last = slot;
      if (live && last && ev.type === 'pointerup') { ed.setResume((r) => last.drop(r), false); setHover(null); if (x.type === 'bullet') ed.select(null); }
      else if (!live) ed.select(x);
    };
    const cancel = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); slot = null; stop(ev); } };
    addEventListener('pointermove', move);
    addEventListener('pointerup', stop);
    addEventListener('pointercancel', stop);
    addEventListener('keydown', cancel, true);
  };

  const shown = drag ? null : hover ?? ed.selected;
  const bar = shown && !typing && !readOnly ? (hover ? frames.hover : frames.selected) : null;
  const act = (fn: (r: Resume) => Resume) => ed.setResume(fn, false);
  const actions = (x: Target) => {
    const movable = ['section', 'entry', 'bullet', 'contact'].includes(x.type);
    const step = (by: -1 | 1) => { act((r) => nudge(r, x, by)); if (x.type === 'bullet') { const n = { ...x, index: x.index + by }; if (n.index >= 0) { ed.select(n); setHover(null); } } };
    const section = x.type === 'section' ? resume.sections.find((s) => s.id === x.id) : null;
    const canAdd = x.type === 'bullet' || x.type === 'entry' || (section && (SHAPE[section.kind] !== 'text' || BULLETED.includes(section.kind)) && !['qr', 'signature'].includes(section.kind));
    const list: [IconName, string, () => void][] = [];
    if (movable) list.push(['up', t('Move up', 'Wyżej'), () => step(-1)], ['down', t('Move down', 'Niżej'), () => step(1)]);
    if (canAdd) list.push(['plus', t('Add below', 'Dodaj poniżej'), () => { const res = addAfter(resume, x, ''); if (res) { act(() => res.resume); ed.focus(res.focus); } }]);
    if (['section', 'entry', 'bullet'].includes(x.type)) list.push(['copy', t('Duplicate', 'Powiel'), () => act((r) => duplicate(r, x))]);
    if (x.type === 'header' || x.type === 'section' || x.type === 'entry') list.push(['edit', t('Open the form', 'Otwórz formularz'), () => { ed.select(x); ed.openForm(x.type === 'header' ? 'contact' : x.type === 'section' ? x.id : findEntry(resume, x.id)!.section.id); }]);
    if (x.type === 'photo') list.push(['edit', t('Crop and adjust', 'Kadruj i popraw'), () => ed.openPhoto()]);
    if (['section', 'entry', 'photo'].includes(x.type)) list.push(['eyeOff', t('Hide', 'Ukryj'), () => { act((r) => hide(r, x)); ed.select(null); setHover(null); ed.toast({ text: t('Hidden from the sheet', 'Ukryto na kartce'), action: t('Undo', 'Cofnij'), run: ed.undo }); }]);
    if (x.type !== 'header') list.push(['trash', t('Delete', 'Usuń'), () => { act((r) => remove(r, x)); ed.select(null); setHover(null); ed.toast({ text: t('Deleted', 'Usunięto'), action: t('Undo', 'Cofnij'), run: ed.undo }); }]);
    return list;
  };

  const sheet = useMemo(() => <Sheet resume={resume} settings={settings} lang={ed.lang} T={EditableText} edit />, [resume, settings, ed.lang]);
  return (
    <div ref={root} className="canvas-root" data-dragging={drag ? '' : undefined}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch' || drag) return;
        setTyping(false);
        if ((e.target as Element).closest('.obar')) return;
        const next = targetOf(e.target as Element);
        if (!sameTarget(next, hover)) setHover(next);
      }}
      onPointerLeave={() => setHover(null)}
      onClick={(e) => {
        const el = e.target as Element;
        if (el.closest('.obar')) return;
        const x = targetOf(el);
        ed.select(x);
        const text = el.closest<HTMLElement>('.ed');
        if (text?.isContentEditable) onType?.(text);
        const dates = el.closest<HTMLElement>('[data-dates]');
        if (dates) { const f = findEntry(resume, dates.dataset.dates!); if (f) ed.openForm(f.section.id); }
      }}
      onDoubleClick={(e) => { if ((e.target as Element).closest('[data-photo]')) ed.openPhoto(); }}
      onKeyDown={(e) => {
        if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          const x = targetOf(e.target as Element);
          const path = (e.target as HTMLElement).dataset?.path;
          if (!x) return;
          e.preventDefault();
          const by = e.key === 'ArrowUp' ? -1 : 1;
          act((r) => nudge(r, x, by));
          if (x.type === 'bullet' && resume) ed.focus(`b:${x.id}:${Math.max(0, x.index + by)}`); else if (path) ed.focus(path);
        } else if (e.key.length === 1 || e.key === 'Backspace') setTyping(true);
      }}
      onFocus={(e) => { const x = targetOf(e.target); if (x && !(e.target as Element).closest('.obar') && !sameTarget(x, ed.selected)) ed.select(x); }}>
      <Paper settings={settings} zoom={zoom} stamp={resume} onPages={onPages} onScale={onScale} id="live-sheet">{sheet}</Paper>
      <div className="overlay">
        {frames.marks.map((b, i) => <span key={i} className={`omark ${b.level}`} style={{ left: b.x - 2, top: b.y - 1, width: b.w + 4, height: b.h + 2 }} />)}
        {!drag && !readOnly && frames.selected && <span className="oframe sel" style={{ left: frames.selected.x - 5, top: frames.selected.y - 3, width: frames.selected.w + 10, height: frames.selected.h + 6 }} />}
        {!drag && !readOnly && frames.hover && !sameTarget(hover, ed.selected) && <span className="oframe" style={{ left: frames.hover.x - 5, top: frames.hover.y - 3, width: frames.hover.w + 10, height: frames.hover.h + 6 }} />}
        {bar && shown && (
          <div className="obar" role="toolbar" aria-label={targetName(resume, shown, ed.lang, t)} style={{ '--ox': `${Math.max(0, bar.x + bar.w + 5)}px`, '--oy': `${bar.y - 3}px` } as React.CSSProperties}>
            {['section', 'entry', 'bullet', 'contact', 'photo'].includes(shown.type) && <button type="button" className="grip" aria-label={t('Drag to move. Alt and arrow keys work too', 'Przeciągnij, aby przenieść. Działa też Alt i strzałki')} onPointerDown={(e) => startDrag(e, shown)}><Icon name="grip" /><span>{targetName(resume, shown, ed.lang, t)}</span></button>}
            {actions(shown).map(([icon, label, run]) => <button key={icon} type="button" aria-label={label} title={label} onClick={run}><Icon name={icon} /></button>)}
          </div>
        )}
        {!readOnly && !drag && edge && <button type="button" className="oedge" style={{ left: edge.x - 6, top: edge.y, height: edge.h }} aria-label={t('Width of the side column. Drag or use the arrow keys', 'Szerokość bocznej kolumny. Przeciągnij lub użyj strzałek')}
          onKeyDown={(e) => { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); ed.set({ side: Math.min(45, Math.max(22, settings.side + d * edge.sign)) }); } }}
          onPointerDown={(e) => { e.preventDefault(); const from = e.clientX; const side = settings.side; const move = (ev: PointerEvent) => ed.set({ side: Math.round(Math.min(45, Math.max(22, side + ((ev.clientX - from) / edge.page) * 100 * edge.sign)) * 2) / 2 }); const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); }; addEventListener('pointermove', move); addEventListener('pointerup', up); }} />}
        {drag?.slot && <span className="oline" style={{ left: drag.slot.box.x, top: drag.slot.box.y, width: drag.slot.box.w, height: drag.slot.box.h }} />}
        {drag && <span className="oghost" style={{ left: drag.x + 12, top: drag.y + 10 }}>{targetName(resume, drag.target, ed.lang, t)}</span>}
      </div>
    </div>
  );
}
