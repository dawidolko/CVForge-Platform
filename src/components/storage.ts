/* File names, downloads and reading a JSON backup. Saving itself lives in lib/library.ts. */

import type { Resume, Settings } from '@/lib/model';
import { normaliseResume } from '@/lib/model';

/** A file name derived from the person's name, safe for any file system. */
export function fileName(fullName: string): string {
  const base = fullName
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return base ? `cv-${base}` : 'cv';
}

export function download(content: BlobPart, name: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export type ImportResult = { ok: true; resume: Resume; settings: Settings | null } | { ok: false };

/*
 * Import validates the shape before replacing anything. A file from another
 * tool, or a truncated one, must not be able to wipe someone's work.
 */
export async function importJson(file: File): Promise<ImportResult> {
  try {
    const raw = JSON.parse(await file.text()) as { resume?: Resume; settings?: Settings };
    const resume = raw.resume;
    if (!resume || typeof resume !== 'object' || !resume.contact || !Array.isArray(resume.experience)) {
      return { ok: false };
    }
    return { ok: true, resume: normaliseResume(resume), settings: raw.settings ?? null };
  } catch {
    return { ok: false };
  }
}
