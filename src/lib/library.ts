/* Several CV versions side by side, saved on this device, with migration from the single-CV format. */
import type { CvDoc, Locale, Resume, Settings } from './model';
import { DEFAULT_SETTINGS, emptyLetter, emptyResume, newId, normaliseResume, normaliseSettings } from './model';

export type Library = { activeId: string; docs: CvDoc[] };

export const LIBRARY_KEY = 'cvforge:library';

export function makeDoc(name: string, resume: Resume = emptyResume(), settings: Settings = DEFAULT_SETTINGS): CvDoc {
  return { id: newId(), name, resume, settings, letter: emptyLetter(), advert: '', updatedAt: Date.now() };
}

export function addDoc(library: Library, doc: CvDoc): Library {
  return { activeId: doc.id, docs: [...library.docs, doc] };
}

export function duplicateDoc(library: Library, id: string, suffix: string): Library {
  const source = library.docs.find((d) => d.id === id);
  if (!source) return library;
  const copy: CvDoc = { ...structuredClone(source), id: newId(), name: `${source.name} ${suffix}`, updatedAt: Date.now() };
  return addDoc(library, copy);
}

export function renameDoc(library: Library, id: string, name: string): Library {
  return { ...library, docs: library.docs.map((d) => (d.id === id ? { ...d, name: name.trim() || d.name } : d)) };
}

/** The last document cannot be removed; there is always something to edit. */
export function deleteDoc(library: Library, id: string): Library {
  if (library.docs.length < 2) return library;
  const docs = library.docs.filter((d) => d.id !== id);
  return { activeId: library.activeId === id ? docs[0].id : library.activeId, docs };
}

export function updateDoc(library: Library, id: string, change: (doc: CvDoc) => CvDoc): Library {
  return { ...library, docs: library.docs.map((d) => (d.id === id ? { ...change(d), updatedAt: Date.now() } : d)) };
}

export function parseLibrary(raw: string | null): Library | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<Library>;
    if (!Array.isArray(data.docs) || !data.docs.length) return null;
    const docs = data.docs.map((d): CvDoc => ({
      id: typeof d.id === 'string' ? d.id : newId(),
      name: typeof d.name === 'string' ? d.name : 'CV',
      resume: normaliseResume(d.resume),
      settings: normaliseSettings(d.settings),
      letter: { ...emptyLetter(), ...(d.letter ?? {}) },
      advert: typeof d.advert === 'string' ? d.advert : '',
      updatedAt: Number(d.updatedAt) || 0,
    }));
    return { docs, activeId: docs.some((d) => d.id === data.activeId) ? data.activeId! : docs[0].id };
  } catch {
    return null;
  }
}

/* localStorage throws in private mode or when site data is blocked. */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function loadLibrary(lang: Locale, fallback: Resume): Library {
  const saved = parseLibrary(read(LIBRARY_KEY));
  if (saved) return saved;
  const name = lang === 'pl' ? 'Moje CV' : 'My CV';
  let doc = makeDoc(name, fallback);
  try {
    const resume = read('cvforge:resume');
    if (resume) {
      const settings = read('cvforge:settings');
      doc = makeDoc(name, normaliseResume(JSON.parse(resume)), normaliseSettings(settings ? JSON.parse(settings) : {}));
    }
  } catch {
    /* A damaged old save is left where it is. */
  }
  return { activeId: doc.id, docs: [doc] };
}

/** Returns false when the browser refused to store it. */
export function saveLibrary(library: Library): boolean {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
    return true;
  } catch {
    return false;
  }
}
