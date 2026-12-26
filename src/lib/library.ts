/*
 * Several CV versions side by side, saved on this device, with migration from the older formats.
 * storeDoc adds documents made outside the editor; the last one is open when the editor starts.
 * deleteDoc: The last document cannot be removed; there is always something to edit.
 * read: localStorage throws in private mode or when site data is blocked.
 * loadLibrary: `fresh` is true when nothing was saved here before.
 * saveLibrary: Returns false when the browser refused to store it.
 */
import type { CvDoc, Locale, Resume, Settings, Version } from './model';
import { DEFAULT_SETTINGS, emptyLetter, emptyResume, newId, normaliseResume, normaliseSettings } from './model';

export type Library = { activeId: string; docs: CvDoc[] };
export const LIBRARY_KEY = 'cvforge:library';

export function makeDoc(name: string, lang: Locale, resume: Resume = emptyResume(), settings: Settings = DEFAULT_SETTINGS): CvDoc {
  return { id: newId(), name, lang, resume, settings, letter: emptyLetter(), advert: '', ignored: [], versions: [], updatedAt: Date.now() };
}
export const addDoc = (library: Library, doc: CvDoc): Library => ({ activeId: doc.id, docs: [...library.docs, doc] });
export function duplicateDoc(library: Library, id: string, name: string): Library {
  const source = library.docs.find((d) => d.id === id);
  return source ? addDoc(library, { ...structuredClone(source), id: newId(), name, versions: [], updatedAt: Date.now() }) : library;
}
export function deleteDoc(library: Library, id: string): Library {
  if (library.docs.length < 2) return library;
  const docs = library.docs.filter((d) => d.id !== id);
  return { activeId: library.activeId === id ? docs[0].id : library.activeId, docs };
}
export const updateDoc = (library: Library, id: string, change: (doc: CvDoc) => CvDoc): Library => ({
  ...library, docs: library.docs.map((d) => { if (d.id !== id) return d; const next = change(d); return next === d ? d : { ...next, updatedAt: Date.now() }; }),
});
export const addVersion = (doc: CvDoc, name: string): CvDoc => ({ ...doc, versions: [{ id: newId(), name, at: Date.now(), resume: doc.resume, settings: doc.settings }, ...doc.versions].slice(0, 30) });
export const restoreVersion = (doc: CvDoc, id: string): CvDoc => { const v = doc.versions.find((x) => x.id === id); return v ? { ...doc, resume: v.resume, settings: v.settings } : doc; };

export function parseDoc(d: Partial<CvDoc>, lang: Locale): CvDoc {
  return {
    id: typeof d.id === 'string' ? d.id : newId(), name: typeof d.name === 'string' ? d.name : 'CV', lang: d.lang === 'pl' || d.lang === 'en' ? d.lang : lang,
    resume: normaliseResume(d.resume, d.settings), settings: normaliseSettings(d.settings), letter: { ...emptyLetter(), ...(d.letter ?? {}) }, advert: typeof d.advert === 'string' ? d.advert : '',
    ignored: Array.isArray(d.ignored) ? d.ignored.filter((x) => typeof x === 'string') : [],
    versions: Array.isArray(d.versions) ? d.versions.map((v): Version => ({ id: String(v.id), name: String(v.name), at: Number(v.at) || 0, resume: normaliseResume(v.resume), settings: normaliseSettings(v.settings) })) : [],
    updatedAt: Number(d.updatedAt) || 0,
  };
}
export function parseLibrary(raw: string | null, lang: Locale): Library | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<Library>;
    if (!Array.isArray(data.docs) || !data.docs.length) return null;
    const docs = data.docs.map((d) => parseDoc(d, lang));
    return { docs, activeId: docs.some((d) => d.id === data.activeId) ? data.activeId! : docs[0].id };
  } catch { return null; }
}

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
export const docName = (lang: Locale) => (lang === 'pl' ? 'Moje CV' : 'My CV');
export function loadLibrary(lang: Locale, sample: () => CvDoc): { library: Library; fresh: boolean } {
  const saved = parseLibrary(read(LIBRARY_KEY), lang);
  if (saved) return { library: saved, fresh: false };
  try {
    const resume = read('cvforge:resume');
    if (resume) {
      const settings = JSON.parse(read('cvforge:settings') ?? '{}') as unknown;
      const doc = makeDoc(docName(lang), lang, normaliseResume(JSON.parse(resume), settings), normaliseSettings(settings));
      return { library: { activeId: doc.id, docs: [doc] }, fresh: false };
    }
  } catch { /* A damaged old save is left where it is. */ }
  const doc = sample();
  return { library: { activeId: doc.id, docs: [doc] }, fresh: true };
}
export function saveLibrary(library: Library): boolean {
  try { localStorage.setItem(LIBRARY_KEY, JSON.stringify(library)); return true; } catch { return false; }
}
export function storeDoc(lang: Locale, ...made: CvDoc[]): void {
  const docs = made.map((d) => ({ ...parseDoc(d, lang), id: newId() }));
  const { library, fresh } = loadLibrary(lang, () => docs[0]);
  saveLibrary(docs.slice(fresh ? 1 : 0).reduce(addDoc, library));
}
