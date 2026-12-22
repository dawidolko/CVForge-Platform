/* Words printed on the CV sheet itself, in both languages. */
import type { Locale } from './model';

export const LABELS = {
  en: {
    contact: 'Contact', summary: 'Profile', experience: 'Work experience', education: 'Education',
    projects: 'Projects', skills: 'Skills', languages: 'Languages', present: 'present', subject: 'Subject',
    photo: 'Photo',
  },
  pl: {
    contact: 'Kontakt', summary: 'Podsumowanie zawodowe', experience: 'Doświadczenie zawodowe', education: 'Wykształcenie',
    projects: 'Projekty', skills: 'Umiejętności', languages: 'Języki', present: 'obecnie', subject: 'Dotyczy',
    photo: 'Zdjęcie',
  },
} satisfies Record<Locale, Record<string, string>>;
