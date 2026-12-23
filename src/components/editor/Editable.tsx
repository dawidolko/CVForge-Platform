'use client';
/* A text on the sheet that is edited in place and kept in step with the forms. */
import { useLayoutEffect, useRef } from 'react';
import { bulletsOf, getPath, setBullets, setPath as applyPath } from '@/lib/ops';
import type { TextComponent, TextProps } from '../cv/text';
import { useEditor } from './context';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const toHtml = (text: string) => esc(text)
  .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
  .replace(/\[([^\]\n]+)\]\(((?:https?:|mailto:|tel:)[^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/\n/g, '<br>');

/** The markup of what is in an element, the other way round. */
export function serialise(node: Node): string {
  let out = '';
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) { out += n.nodeValue ?? ''; return; }
    if (!(n instanceof HTMLElement)) return;
    if (n.tagName === 'BR') { out += '\n'; return; }
    const inner = serialise(n);
    const wrap = (mark: string) => (inner.trim() ? inner.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${mark}$2${mark}$3`) : inner);
    if (/^(B|STRONG)$/.test(n.tagName)) out += wrap('**');
    else if (/^(I|EM)$/.test(n.tagName)) out += wrap('*');
    else if (n.tagName === 'A') out += inner.trim() ? `[${inner}](${n.getAttribute('href') ?? ''})` : '';
    else if (/^(DIV|P)$/.test(n.tagName)) out += (out && !out.endsWith('\n') ? '\n' : '') + inner;
    else out += inner;
  });
  return out;
}

function Editable({ path, value, className = '', as: Tag = 'span', hint, multi, label }: TextProps) {
  const ed = useEditor();
  const ref = useRef<HTMLElement>(null);
  const rev = useRef(ed.rev);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const same = serialise(el) === value;
    if (!same && (document.activeElement !== el || rev.current !== ed.rev)) el.innerHTML = toHtml(value);
    rev.current = ed.rev;
  });
  const commit = () => {
    const el = ref.current!;
    let text = serialise(el);
    if (text === '\n') { el.innerHTML = ''; text = ''; }
    if (text !== getPath(ed.doc.resume, path)) ed.setResume((r) => {
      const [type, id, field] = path.split(':');
      if (type === 'b' && !bulletsOf(r, id).length) return setBullets(r, id, [text]);
      return field === 'title' && type === 's' && text === value && !getPath(r, path) ? r : applyPath(r, path, text);
    });
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = ref.current!;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'u') return e.preventDefault();
    const [type, id, field] = path.split(':');
    const range = getSelection()?.rangeCount ? getSelection()!.getRangeAt(0) : null;
    if (e.key === 'Enter' && type === 'b' && range) {
      e.preventDefault();
      const cut = (side: 'before' | 'after') => {
        const r = document.createRange();
        r.selectNodeContents(el);
        if (side === 'before') r.setEnd(range.startContainer, range.startOffset); else r.setStart(range.endContainer, range.endOffset);
        return serialise(r.cloneContents());
      };
      const parts = [cut('before').trimEnd(), cut('after').trimStart()];
      const index = Number(field);
      el.innerHTML = toHtml(parts[0]);
      ed.setResume((r) => { const list = bulletsOf(r, id); list.splice(index, 1, ...parts); return setBullets(r, id, list); }, false);
      ed.focus(`b:${id}:${index + 1}`, true);
    } else if (e.key === 'Enter' && !multi) {
      e.preventDefault();
      el.blur();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      document.execCommand('insertLineBreak');
    } else if (e.key === 'Backspace' && type === 'b' && range?.collapsed) {
      const r = document.createRange();
      r.selectNodeContents(el);
      r.setEnd(range.startContainer, range.startOffset);
      const index = Number(field);
      if (r.toString() || (index === 0 && serialise(el).trim())) return;
      e.preventDefault();
      const rest = serialise(el).trim();
      const list = bulletsOf(ed.doc.resume, id);
      if (list.length < 2 && !rest) { ed.setResume((x) => setBullets(x, id, [])); return; }
      ed.setResume((x) => { const l = bulletsOf(x, id); l.splice(index, 1); if (rest && index > 0) l[index - 1] = `${l[index - 1]} ${rest}`; return setBullets(x, id, l); }, false);
      ed.focus(`b:${id}:${Math.max(0, index - 1)}`);
    } else if (e.key === 'Escape') { e.stopPropagation(); el.blur(); }
  };
  const Any = Tag as 'span';
  return (
    <Any ref={ref as React.RefObject<HTMLSpanElement>} className={`ed ${className}`} contentEditable suppressContentEditableWarning role="textbox" aria-multiline={multi || undefined} aria-label={label ?? hint ?? ed.t('Text on the sheet', 'Tekst na kartce')}
      data-path={path} data-hint={hint} spellCheck lang={ed.lang} onInput={commit} onKeyDown={onKeyDown}
      onBlur={() => { const el = ref.current!; if (serialise(el) !== value) el.innerHTML = toHtml(value); }}
      onPaste={(e) => {
        const image = [...e.clipboardData.files].find((f) => f.type.startsWith('image/'));
        e.preventDefault();
        if (image) return ed.openPhoto(image);
        const text = e.clipboardData.getData('text/plain').replace(/\r/g, '');
        const [type, id, field] = path.split(':');
        const rows = text.split('\n').map((l) => l.replace(/^\s*[-•·▪*]\s+/, '').trim()).filter(Boolean);
        if (type === 'b' && rows.length > 1) {
          ed.setResume((r) => { const list = bulletsOf(r, id); const at = Number(field); list.splice(at, list[at]?.trim() ? 0 : 1, ...rows); return setBullets(r, id, list); }, false);
          ed.focus(`b:${id}:${Number(field) + rows.length - 1}`);
        } else document.execCommand('insertText', false, multi ? text : text.replace(/\s*\n\s*/g, ' '));
      }} />
  );
}
export const EditableText: TextComponent = (props) => <Editable {...props} />;
