/* Undo and redo over whole document states; quick successive edits count as one step. */
export type History<T> = { past: T[]; present: T; future: T[]; stamp: number };

const LIMIT = 100;
const MERGE_MS = 700;

export const startHistory = <T>(present: T): History<T> => ({ past: [], present, future: [], stamp: 0 });

export function push<T>(history: History<T>, next: T, now: number, merge = true): History<T> {
  if (next === history.present) return history;
  const merged = merge && history.past.length > 0 && now - history.stamp < MERGE_MS;
  return {
    past: merged ? history.past : [...history.past, history.present].slice(-LIMIT),
    present: next,
    future: [],
    stamp: merge ? now : 0,
  };
}

export function undo<T>(history: History<T>): History<T> {
  if (!history.past.length) return history;
  return { past: history.past.slice(0, -1), present: history.past[history.past.length - 1], future: [history.present, ...history.future], stamp: 0 };
}

export function redo<T>(history: History<T>): History<T> {
  if (!history.future.length) return history;
  return { past: [...history.past, history.present], present: history.future[0], future: history.future.slice(1), stamp: 0 };
}

export function move<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
