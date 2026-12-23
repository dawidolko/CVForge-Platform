/* The ten templates: layout, parser safety and the text describing each one. */
import type { FontPair, Locale, TemplateId } from './model';

export type TemplateInfo = {
  id: TemplateId;
  layout: 'single' | 'aside-left' | 'aside-right';
  /** True when the sheet is one text column that a parser reads in order. */
  safe: boolean;
  fontPair: FontPair;
  accent: string;
  name: Record<Locale, string>;
  blurb: Record<Locale, string>;
  bestFor: Record<Locale, string>;
};

export const TEMPLATES: TemplateInfo[] = [
  {
    id: 'classic', layout: 'single', safe: true, fontPair: 'grotesk', accent: '#171411',
    name: { en: 'Classic', pl: 'Klasyczny' },
    blurb: {
      en: 'One column with ruled section headings. Nothing stands between a parser and your text.',
      pl: 'Jedna kolumna i nagłówki sekcji podkreślone linią. Nic nie stoi między parserem a Twoim tekstem.',
    },
    bestFor: {
      en: 'Large companies, public offices and any form that feeds an applicant tracking system.',
      pl: 'Duże firmy, urzędy i każdy formularz, który trafia do systemu rekrutacyjnego ATS.',
    },
  },
  {
    id: 'sidebar', layout: 'aside-left', safe: false, fontPair: 'grotesk', accent: '#1e3a5f',
    name: { en: 'Sidebar', pl: 'Z bocznym panelem' },
    blurb: {
      en: 'A solid column for contact, skills and languages, so the work history gets the wide side.',
      pl: 'Barwna kolumna na kontakt, umiejętności i języki, a szeroka strona zostaje dla doświadczenia.',
    },
    bestFor: {
      en: 'CVs you hand over or e-mail to a person. A parser may mix the two columns.',
      pl: 'CV wręczane lub wysyłane bezpośrednio do człowieka. Parser może wymieszać dwie kolumny.',
    },
  },
  {
    id: 'minimal', layout: 'single', safe: true, fontPair: 'book', accent: '#171411',
    name: { en: 'Minimal', pl: 'Minimalistyczny' },
    blurb: {
      en: 'A serif, generous white space and headings without rules. Calm and very readable.',
      pl: 'Krój szeryfowy, dużo światła i nagłówki bez linii. Spokojny i bardzo czytelny.',
    },
    bestFor: {
      en: 'Law, finance, research and anyone with a short, strong history.',
      pl: 'Prawo, finanse, nauka oraz osoby z krótką, mocną historią zatrudnienia.',
    },
  },
  {
    id: 'timeline', layout: 'single', safe: false, fontPair: 'grotesk', accent: '#1d6b5c',
    name: { en: 'Timeline', pl: 'Oś czasu' },
    blurb: {
      en: 'Experience and education hang on a vertical line, so progress is visible at a glance.',
      pl: 'Doświadczenie i edukacja ułożone na pionowej linii, więc rozwój widać od razu.',
    },
    bestFor: {
      en: 'A career with clear steps upward. The decorative line is ignored by most parsers, but not all.',
      pl: 'Kariera z wyraźnymi szczeblami. Większość parserów pomija ozdobną linię, ale nie wszystkie.',
    },
  },
  {
    id: 'compact', layout: 'single', safe: true, fontPair: 'grotesk', accent: '#155e75',
    name: { en: 'Compact', pl: 'Zwarty' },
    blurb: {
      en: 'Tight leading and inline skills. The most text on one page while staying a single column.',
      pl: 'Ciasna interlinia i umiejętności w jednym ciągu. Najwięcej treści na stronie, wciąż w jednej kolumnie.',
    },
    bestFor: {
      en: 'Long histories that have to fit one page.',
      pl: 'Długa historia zatrudnienia, która ma się zmieścić na jednej stronie.',
    },
  },
  {
    id: 'modern', layout: 'aside-right', safe: false, fontPair: 'editorial', accent: '#9f1239',
    name: { en: 'Modern', pl: 'Nowoczesny' },
    blurb: {
      en: 'A full colour band carries your name; skills and languages sit in a narrow right column.',
      pl: 'Pełny kolorowy pas z nazwiskiem, a umiejętności i języki w wąskiej prawej kolumnie.',
    },
    bestFor: {
      en: 'Marketing, sales and creative roles where a person opens the file first.',
      pl: 'Marketing, sprzedaż i zawody kreatywne, gdzie plik otwiera najpierw człowiek.',
    },
  },
  {
    id: 'gazette', layout: 'single', safe: true, fontPair: 'book', accent: '#171411',
    name: { en: 'Gazette', pl: 'Gazetowy' },
    blurb: {
      en: 'A newspaper masthead: your name centred between double rules, centred headings below.',
      pl: 'Winieta jak w gazecie: nazwisko na środku między podwójnymi liniami i wyśrodkowane nagłówki.',
    },
    bestFor: {
      en: 'Teaching, writing, culture and administration.',
      pl: 'Edukacja, redakcja, kultura i administracja.',
    },
  },
  {
    id: 'ledger', layout: 'single', safe: true, fontPair: 'editorial', accent: '#7c5a10',
    name: { en: 'Ledger', pl: 'Księgowy' },
    blurb: {
      en: 'Headings stand in the left margin like column titles in an account book.',
      pl: 'Nagłówki stoją na lewym marginesie jak tytuły rubryk w księdze rachunkowej.',
    },
    bestFor: {
      en: 'Accounting, engineering and project work where order is the point.',
      pl: 'Księgowość, inżynieria i projekty, gdzie liczy się porządek.',
    },
  },
  {
    id: 'monogram', layout: 'aside-right', safe: false, fontPair: 'press', accent: '#3f6212',
    name: { en: 'Monogram', pl: 'Monogram' },
    blurb: {
      en: 'Your initials set as a large stamp, with a quiet right column for short facts.',
      pl: 'Inicjały jako duża pieczęć i spokojna prawa kolumna na krótkie informacje.',
    },
    bestFor: {
      en: 'Freelancers and design roles. Not meant for automated screening.',
      pl: 'Freelancerzy i branża projektowa. Nie do automatycznej selekcji.',
    },
  },
  {
    id: 'foundry', layout: 'single', safe: true, fontPair: 'press', accent: '#a93c07',
    name: { en: 'Foundry', pl: 'Odlewnia' },
    blurb: {
      en: 'A poster-sized condensed name and heavy black bars for headings. Loud, still one column.',
      pl: 'Nazwisko złożone wielkim wąskim krojem i ciężkie czarne belki nagłówków. Głośny, a wciąż jedna kolumna.',
    },
    bestFor: {
      en: 'Trades, logistics, hospitality and anyone who wants to be remembered.',
      pl: 'Zawody techniczne, logistyka, gastronomia i każdy, kto chce zostać zapamiętany.',
    },
  },
];

export function templateInfo(id: TemplateId): TemplateInfo {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
