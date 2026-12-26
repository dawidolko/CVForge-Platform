/* Section names and small words printed on the sheet.
   nb: Keeps Polish one-letter words with the next word, so none is left at the end of a line. */
import type { ContactKey, Kind, Locale, Section } from './model';

type Labels = { sections: Record<Kind, string>; contact: string; present: string; photo: string; native: string; fields: Record<ContactKey, string>; page: string };

export const LABELS: Record<Locale, Labels> = {
  en: {
    sections: {
      summary: 'Profile', experience: 'Work experience', education: 'Education', skills: 'Skills', languages: 'Languages', projects: 'Projects', certificates: 'Certificates',
      courses: 'Courses', awards: 'Awards', publications: 'Publications', volunteering: 'Volunteering', references: 'References', interests: 'Interests', licences: 'Driving licence',
      links: 'Links', qr: 'QR code', signature: 'Signature', list: 'Additional information', timeline: 'Other experience', text: 'About', tags: 'Keywords',
    },
    contact: 'Contact', present: 'present', photo: 'Photo', native: 'native', page: 'Page',
    fields: { email: 'E-mail', phone: 'Phone', location: 'Town', website: 'Website', linkedin: 'LinkedIn', github: 'GitHub' },
  },
  pl: {
    sections: {
      summary: 'Podsumowanie', experience: 'Doświadczenie zawodowe', education: 'Wykształcenie', skills: 'Umiejętności', languages: 'Języki', projects: 'Projekty', certificates: 'Certyfikaty',
      courses: 'Kursy i szkolenia', awards: 'Nagrody', publications: 'Publikacje', volunteering: 'Wolontariat', references: 'Referencje', interests: 'Zainteresowania', licences: 'Prawo jazdy',
      links: 'Linki', qr: 'Kod QR', signature: 'Podpis', list: 'Informacje dodatkowe', timeline: 'Inne doświadczenie', text: 'O mnie', tags: 'Słowa kluczowe',
    },
    contact: 'Kontakt', present: 'obecnie', photo: 'Zdjęcie', native: 'ojczysty', page: 'Strona',
    fields: { email: 'E-mail', phone: 'Telefon', location: 'Miejscowość', website: 'Strona WWW', linkedin: 'LinkedIn', github: 'GitHub' },
  },
};

export const sectionTitle = (s: Section, lang: Locale) => s.title.trim() || LABELS[lang].sections[s.kind];
export const levelText = (level: number, lang: Locale) => (level === 7 ? LABELS[lang].native : ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'][level] ?? '');

export const nb = (text: string) => text.replace(/(?<=^|[\s(])([aiouwzAIOUWZ]) /g, '$1\u00a0');
