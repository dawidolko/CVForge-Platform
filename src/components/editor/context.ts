'use client';
/* What every part of the editor needs: the document, the way to change it, the selection and both languages. */
import { createContext, useContext } from 'react';
import type { CvDoc, Locale, Resume, Settings } from '@/lib/model';
import type { Path, Target } from '@/lib/ops';
import type { ToastState } from '../ui/kit';

export type EditorApi = {
  doc: CvDoc; lang: Locale; uiLang: Locale;
  /** Picks the text of the interface language; both stand side by side so they stay in step. */
  t: (en: string, pl: string) => string;
  edit: (change: (doc: CvDoc) => CvDoc, merge?: boolean) => void;
  setResume: (change: (r: Resume) => Resume, merge?: boolean) => void;
  set: (settings: Partial<Settings>) => void;
  selected: Target | null; select: (t: Target | null) => void;
  /** Opens the form of a section or the header in the left panel. */
  openForm: (id: string | null) => void;
  /** Puts the cursor into a text of the sheet after the next render. */
  focus: (path: Path, atStart?: boolean) => void;
  toast: (t: ToastState) => void; undo: () => void;
  openPhoto: (file?: File) => void;
  /** Grows with every undo, so a focused text takes the restored value. */
  rev: number;
};
export const EditorContext = createContext<EditorApi | null>(null);
export const useEditor = () => useContext(EditorContext)!;
