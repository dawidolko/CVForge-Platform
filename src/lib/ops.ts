/* Pure edits of a resume: writing to a path of the sheet, moving, duplicating and removing any part of it. */
import type { ContactKey, Entry, Resume, Section } from './model';
import { BULLETED, emptyEntry, newId, SHAPE } from './model';

/**
 * Paths name every editable text on the sheet:
 * c:fullName, clause, s:SECTION:title, s:SECTION:text, e:ENTRY:title, b:OWNER:INDEX (one bullet of an entry or a list section).
 */
export type Path = string;

const mapSection = (r: Resume, id: string, fn: (s: Section) => Section): Resume => ({ ...r, sections: r.sections.map((s) => (s.id === id ? fn(s) : s)) });
export const mapEntry = (r: Resume, id: string, fn: (e: Entry) => Entry): Resume => ({
  ...r, sections: r.sections.map((s) => (s.entries.some((e) => e.id === id) ? { ...s, entries: s.entries.map((e) => (e.id === id ? fn(e) : e)) } : s)),
});
export { mapSection };

export const findEntry = (r: Resume, id: string) => {
  for (const section of r.sections) {
    const index = section.entries.findIndex((e) => e.id === id);
    if (index >= 0) return { section, entry: section.entries[index], index };
  }
  return null;
};
/** The raw lines of an entry or a list section; empty lines are kept while typing. */
export function bulletsOf(r: Resume, owner: string): string[] {
  const text = findEntry(r, owner)?.entry.text ?? r.sections.find((s) => s.id === owner)?.text ?? '';
  return text === '' ? [] : text.split('\n');
}
export function setBullets(r: Resume, owner: string, list: string[]): Resume {
  const text = list.join('\n');
  return findEntry(r, owner) ? mapEntry(r, owner, (e) => ({ ...e, text })) : mapSection(r, owner, (s) => ({ ...s, text }));
}

/** Puts a point in front of every line, or takes the points away when all lines have one. */
export function toggleList(text: string): string {
  const rows = text.split('\n').filter((l) => l.trim());
  const on = rows.length > 0 && rows.every((l) => /^\s*•\s/.test(l));
  const bare = rows.map((l) => l.replace(/^\s*•\s+/, ''));
  if (on) return bare.join('\n');
  // One paragraph becomes a point per sentence; a list of one point says nothing.
  const parts = bare.length === 1 ? bare[0].split(/(?<=[.!?])\s+(?=\p{Lu})/u) : bare;
  return parts.map((l) => `• ${l}`).join('\n');
}

export function setPath(r: Resume, path: Path, value: string): Resume {
  const [type, id, field] = path.split(':');
  if (type === 'c') return { ...r, contact: { ...r.contact, [id]: value } };
  if (type === 'clause') return { ...r, clause: value };
  if (type === 's') return mapSection(r, id, (s) => ({ ...s, [field]: value }));
  if (type === 'e') return mapEntry(r, id, (e) => ({ ...e, [field]: value }));
  if (type === 'b') {
    const list = bulletsOf(r, id);
    list[Number(field)] = value.replace(/\n/g, ' ');
    return setBullets(r, id, list);
  }
  return r;
}
export function getPath(r: Resume, path: Path): string {
  const [type, id, field] = path.split(':');
  if (type === 'c') return String(r.contact[id as ContactKey] ?? '');
  if (type === 'clause') return r.clause;
  if (type === 's') return String(r.sections.find((s) => s.id === id)?.[field as 'title'] ?? '');
  if (type === 'e') return String(findEntry(r, id)?.entry[field as 'title'] ?? '');
  return bulletsOf(r, id)[Number(field)] ?? '';
}

/** Something on the sheet that can be selected and moved. */
export type Target =
  | { type: 'section'; id: string } | { type: 'entry'; id: string } | { type: 'bullet'; id: string; index: number }
  | { type: 'contact'; id: ContactKey } | { type: 'photo' } | { type: 'header' } | { type: 'clause' };

const insert = <T,>(list: T[], at: number, item: T) => [...list.slice(0, at), item, ...list.slice(at)];

/** Moves a section before another one (null: to the end), and into the main or side column. */
export function placeSection(r: Resume, id: string, before: string | null, col?: 'main' | 'side'): Resume {
  const section = r.sections.find((s) => s.id === id);
  if (!section || before === id) return col && section ? mapSection(r, id, (s) => ({ ...s, col })) : r;
  const rest = r.sections.filter((s) => s.id !== id);
  const at = before ? rest.findIndex((s) => s.id === before) : rest.length;
  return { ...r, sections: insert(rest, at < 0 ? rest.length : at, col ? { ...section, col } : section) };
}
/** Moves an entry before another one of the same or an equally shaped section. */
export function placeEntry(r: Resume, id: string, sectionId: string, before: string | null): Resume {
  const from = findEntry(r, id);
  const to = r.sections.find((s) => s.id === sectionId);
  if (!from || !to || before === id || SHAPE[from.section.kind] !== SHAPE[to.kind]) return r;
  const without: Resume = { ...r, sections: r.sections.map((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) })) };
  return mapSection(without, sectionId, (s) => {
    const at = before ? s.entries.findIndex((e) => e.id === before) : -1;
    return { ...s, entries: insert(s.entries, at < 0 ? s.entries.length : at, from.entry) };
  });
}
export function placeBullet(r: Resume, owner: string, index: number, toOwner: string, toIndex: number): Resume {
  const list = bulletsOf(r, owner);
  const [item] = list.splice(index, 1);
  if (item === undefined) return r;
  const next = setBullets(r, owner, list);
  const target = owner === toOwner ? list : bulletsOf(next, toOwner);
  return setBullets(next, toOwner, insert(target, owner === toOwner && toIndex > index ? toIndex - 1 : toIndex, item));
}
export function placeContact(r: Resume, key: ContactKey, before: ContactKey | null): Resume {
  if (key === before) return r;
  const order = r.contact.order.filter((k) => k !== key);
  return { ...r, contact: { ...r.contact, order: insert(order, before ? order.indexOf(before) : order.length, key) } };
}

/** One step up or down for the keyboard and the toolbar. Entries leave their section only by dragging. */
export function nudge(r: Resume, t: Target, by: -1 | 1): Resume {
  const swap = <T,>(list: T[], i: number) => {
    const j = i + by;
    if (i < 0 || j < 0 || j >= list.length) return list;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };
  if (t.type === 'section') return { ...r, sections: swap(r.sections, r.sections.findIndex((s) => s.id === t.id)) };
  if (t.type === 'entry') {
    const found = findEntry(r, t.id);
    return found ? mapSection(r, found.section.id, (s) => ({ ...s, entries: swap(s.entries, found.index) })) : r;
  }
  if (t.type === 'bullet') return setBullets(r, t.id, swap(bulletsOf(r, t.id), t.index));
  if (t.type === 'contact') {
    const shown = r.contact.order.filter((k) => r.contact[k].trim());
    return { ...r, contact: { ...r.contact, order: [...swap(shown, shown.indexOf(t.id)), ...r.contact.order.filter((k) => !shown.includes(k))] } };
  }
  return r;
}
export function duplicate(r: Resume, t: Target): Resume {
  if (t.type === 'section') {
    const at = r.sections.findIndex((s) => s.id === t.id);
    const copy = { ...r.sections[at], id: newId(), entries: r.sections[at].entries.map((e) => ({ ...e, id: newId() })) };
    return { ...r, sections: insert(r.sections, at + 1, copy) };
  }
  if (t.type === 'entry') {
    const found = findEntry(r, t.id);
    return found ? mapSection(r, found.section.id, (s) => ({ ...s, entries: insert(s.entries, found.index + 1, { ...found.entry, id: newId() }) })) : r;
  }
  if (t.type === 'bullet') return setBullets(r, t.id, insert(bulletsOf(r, t.id), t.index + 1, bulletsOf(r, t.id)[t.index]));
  return r;
}
export function remove(r: Resume, t: Target): Resume {
  if (t.type === 'section') return { ...r, sections: r.sections.filter((s) => s.id !== t.id) };
  if (t.type === 'entry') return { ...r, sections: r.sections.map((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== t.id) })) };
  if (t.type === 'bullet') return setBullets(r, t.id, bulletsOf(r, t.id).filter((_, i) => i !== t.index));
  if (t.type === 'contact') return setPath(r, `c:${t.id}`, '');
  if (t.type === 'photo') return { ...r, photo: { ...r.photo, src: '', original: '' } };
  if (t.type === 'clause') return { ...r, clause: '' };
  return r;
}
export function hide(r: Resume, t: Target): Resume {
  if (t.type === 'section') return mapSection(r, t.id, (s) => ({ ...s, hidden: !s.hidden }));
  if (t.type === 'entry') return mapEntry(r, t.id, (e) => ({ ...e, hidden: !e.hidden }));
  if (t.type === 'photo') return { ...r, photo: { ...r.photo, hidden: !r.photo.hidden } };
  return r;
}
/** Adds an entry, or a bullet, right after the given one. Returns the new resume and the path to put the cursor in. */
export function addAfter(r: Resume, t: Target, sample: string): { resume: Resume; focus: Path } | null {
  if (t.type === 'bullet') return { resume: setBullets(r, t.id, insert(bulletsOf(r, t.id), t.index + 1, sample)), focus: `b:${t.id}:${t.index + 1}` };
  if (t.type === 'entry') {
    const found = findEntry(r, t.id)!;
    const entry = emptyEntry({ title: sample });
    return { resume: mapSection(r, found.section.id, (s) => ({ ...s, entries: insert(s.entries, found.index + 1, entry) })), focus: `e:${entry.id}:title` };
  }
  if (t.type === 'section') {
    const section = r.sections.find((s) => s.id === t.id)!;
    if (SHAPE[section.kind] === 'text') {
      if (!BULLETED.includes(section.kind)) return null;
      const list = bulletsOf(r, section.id);
      return { resume: setBullets(r, section.id, [...list, sample]), focus: `b:${section.id}:${list.length}` };
    }
    const entry = emptyEntry({ title: sample });
    return { resume: mapSection(r, t.id, (s) => ({ ...s, entries: [...s.entries, entry] })), focus: `e:${entry.id}:title` };
  }
  return null;
}
