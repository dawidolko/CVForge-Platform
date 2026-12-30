/* The templates: layout, header, type and default colours of each, and the words describing it. cv.css draws them.
   isSafe: True when the sheet is one text column that a parser reads in order.
   templateSettings: A template with its own type and colours; page format, dates and levels of the writer
   stay, and so does the look of an imported file, to come back to: `own.base` holds its type and colours.
   infoOf: The template of a document. For "own" it is put together from the layout read from the file. */
import type { FontId, Locale, Own, Settings, TemplateId } from './model';
import { DEFAULT_SETTINGS } from './model';

export const GROUPS = ['classic', 'modern', 'photo', 'columns', 'creative', 'academic', 'ats'] as const;
export type Group = (typeof GROUPS)[number];
export const GROUP_NAMES: Record<Locale, Record<Group, string>> = {
  en: { classic: 'Classic', modern: 'Modern', photo: 'With photo', columns: 'Two columns', creative: 'Creative', academic: 'Academic', ats: 'For ATS' },
  pl: { classic: 'Klasyczne', modern: 'Nowoczesne', photo: 'Ze zdjęciem', columns: 'Dwie kolumny', creative: 'Kreatywne', academic: 'Akademickie', ats: 'Pod ATS' },
};

export type TemplateInfo = {
  id: TemplateId; group: Group; layout: 'single' | 'left' | 'right';
  head: 'left' | 'center' | 'split' | 'band' | 'side' | 'mast' | 'big' | 'mono' | 'card' | 'frame' | 'quarter' | 'own';
  contacts: 'head' | 'side'; heading: Exclude<Settings['heading'], 'auto'>; entry: 'right' | 'left' | 'under' | 'rail';
  tags: Exclude<Settings['tags'], 'auto'>; photo: { place: 'left' | 'right' | 'side'; shape: 'circle' | 'rounded' | 'square' | 'portrait' };
  look: Partial<Settings>; name: Record<Locale, string>; blurb: Record<Locale, string>; best: Record<Locale, string>;
};

type Row = [
  id: TemplateId, group: Group, layout: TemplateInfo['layout'], head: TemplateInfo['head'], contacts: 'head' | 'side', heading: TemplateInfo['heading'],
  entry: TemplateInfo['entry'], tags: TemplateInfo['tags'], place: 'left' | 'right' | 'side', shape: TemplateInfo['photo']['shape'],
  fonts: [head: FontId, body: FontId], accent: string, look: Partial<Settings>, names: [string, string], blurb: [string, string], best: [string, string],
];

const ROWS: Row[] = [
  ['classic', 'classic', 'single', 'left', 'head', 'rule', 'right', 'inline', 'right', 'portrait', ['source', 'source'], '#1f3a5f', {}, ['Classic', 'Klasyczny'],
    ['One column with ruled headings and dates on the right. The layout every recruiter knows.', 'Jedna kolumna, nagłówki z linią i daty po prawej. Układ, który zna każdy rekruter.'],
    ['Large companies, public offices, any application where nothing should distract.', 'Duże firmy, urzędy i każda aplikacja, w której nic nie ma rozpraszać.']],
  ['minimal', 'classic', 'single', 'left', 'head', 'plain', 'under', 'inline', 'right', 'circle', ['serif', 'serif'], '#1b1f26', { gap: 1.25, margin: 20 }, ['Minimal', 'Minimalistyczny'],
    ['A quiet serif, wide margins and no lines at all. White space does the work.', 'Spokojny krój szeryfowy, szerokie marginesy i ani jednej linii. Pracuje światło.'],
    ['Consulting, law, writing and editing.', 'Doradztwo, prawo, praca z tekstem.']],
  ['executive', 'classic', 'single', 'center', 'head', 'lines', 'right', 'inline', 'left', 'rounded', ['garamond', 'garamond'], '#7a5a18', { size: 11.2 }, ['Executive', 'Dyrektorski'],
    ['A centred Garamond heading between two fine rules, section titles set into the line.', 'Wyśrodkowany nagłówek w kroju Garamond między cienkimi liniami, tytuły wpisane w linię.'],
    ['Management, finance and long careers.', 'Kadra zarządzająca, finanse i długi staż.']],
  ['gazette', 'classic', 'single', 'mast', 'head', 'over', 'left', 'inline', 'right', 'square', ['literata', 'literata'], '#8a1c2b', { size: 9.6 }, ['Gazette', 'Gazetowy'],
    ['A newspaper masthead: thick and thin rules around a large name, contact data in one line.', 'Winieta jak w gazecie: gruba i cienka linia wokół dużego nazwiska, kontakt w jednym wierszu.'],
    ['Journalism, publishing, culture and communications.', 'Dziennikarstwo, wydawnictwa, kultura i komunikacja.']],
  ['modern', 'modern', 'single', 'band', 'head', 'short', 'right', 'chips', 'left', 'circle', ['manrope', 'manrope'], '#0e6b54', { size: 9.4 }, ['Modern', 'Nowoczesny'],
    ['A full-width colour band with name and contacts, skills as chips below.', 'Pas koloru na całą szerokość z nazwiskiem i kontaktem, niżej umiejętności jako etykiety.'],
    ['Marketing, sales, product and customer service.', 'Marketing, sprzedaż, produkt i obsługa klienta.']],
  ['timeline', 'modern', 'single', 'left', 'head', 'caps', 'rail', 'chips', 'right', 'rounded', ['figtree', 'figtree'], '#0b5c7a', { size: 9.8 }, ['Timeline', 'Oś czasu'],
    ['A rail runs through your jobs, with a marker for every position.', 'Przez kolejne stanowiska biegnie oś z punktem przy każdym z nich.'],
    ['A steady career you want to show at a glance.', 'Ciągła kariera, którą widać jednym spojrzeniem.']],
  ['ledger', 'modern', 'single', 'split', 'head', 'plain', 'right', 'inline', 'left', 'square', ['public', 'public'], '#1b1f26', { size: 9.6 }, ['Ledger', 'Księgowy'],
    ['Section names stand in the left margin, content in the right column, a hairline between sections.', 'Nazwy sekcji stoją na lewym marginesie, treść w prawej kolumnie, między sekcjami cienka linia.'],
    ['Accounting, administration, engineering.', 'Księgowość, administracja, inżynieria.']],
  ['slate', 'modern', 'right', 'band', 'head', 'plain', 'under', 'chips', 'left', 'rounded', ['inter', 'inter'], '#2b3442', { size: 9.2, side: 31 }, ['Slate', 'Grafitowy'],
    ['A dark heading with a photo, and a narrow column on the right for the short facts.', 'Ciemny nagłówek ze zdjęciem i wąska kolumna po prawej na krótkie fakty.'],
    ['IT, engineering and technical roles.', 'IT, inżynieria i stanowiska techniczne.']],
  ['portrait', 'photo', 'single', 'card', 'head', 'bar', 'right', 'inline', 'left', 'portrait', ['lora', 'source'], '#6b2f3c', {}, ['Portrait', 'Portretowy'],
    ['A large 35:45 photo on a tinted panel beside the name and contact data.', 'Duże zdjęcie 35:45 na lekko barwionym polu obok nazwiska i kontaktu.'],
    ['Hospitality, beauty, events, work with guests.', 'Hotele, uroda, eventy, praca z gośćmi.']],
  ['passport', 'photo', 'single', 'left', 'head', 'rule', 'left', 'inline', 'right', 'portrait', ['source', 'source'], '#0e6b54', { icons: true }, ['Passport photo', 'Ze zdjęciem'],
    ['The layout employers in Poland expect: an ID-size photo top right, dates in their own column.', 'Układ, którego spodziewa się polski pracodawca: zdjęcie w formacie dowodowym po prawej, daty w osobnej kolumnie.'],
    ['Offices, shops, schools and health care in Poland.', 'Biura, sklepy, szkoły i ochrona zdrowia.']],
  ['profile', 'photo', 'right', 'left', 'side', 'plain', 'right', 'list', 'side', 'rounded', ['figtree', 'figtree'], '#a13d1c', { size: 9.6, side: 33, icons: true }, ['Profile', 'Wizytówka'],
    ['Your photo tops a tinted right column with contacts, skills and languages.', 'Zdjęcie otwiera barwioną prawą kolumnę z kontaktem, umiejętnościami i językami.'],
    ['Sales, reception, advice and care.', 'Sprzedaż, recepcja, doradztwo i opieka.']],
  ['gallery', 'photo', 'single', 'center', 'head', 'lines', 'under', 'chips', 'left', 'circle', ['literata', 'figtree'], '#4c5a2a', { size: 9.6 }, ['Round photo', 'Okrągłe zdjęcie'],
    ['A round photo above a centred name, then one calm column.', 'Okrągłe zdjęcie nad wyśrodkowanym nazwiskiem, dalej jedna spokojna kolumna.'],
    ['Teaching, coaching, creative services.', 'Edukacja, szkolenia, usługi kreatywne.']],
  ['sidebar', 'columns', 'left', 'side', 'side', 'caps', 'right', 'list', 'side', 'circle', ['instrument', 'instrument'], '#17414a', { size: 9.4, side: 34, icons: true }, ['Sidebar', 'Boczny panel'],
    ['A solid column holds photo, contact, skills and languages; the work history gets the wide side.', 'Barwna kolumna mieści zdjęcie, kontakt, umiejętności i języki, a szeroka strona zostaje dla doświadczenia.'],
    ['CVs handed over or e-mailed to a person.', 'CV wręczane lub wysyłane bezpośrednio do człowieka.']],
  ['atlas', 'columns', 'right', 'split', 'head', 'over', 'right', 'list', 'right', 'square', ['archivo', 'archivo'], '#b02a1e', { size: 9.4, side: 30 }, ['Atlas', 'Atlas'],
    ['A name across the page, then two columns hung from strong rules.', 'Nazwisko przez całą stronę, pod nim dwie kolumny zawieszone na mocnych liniach.'],
    ['Architecture, planning, research.', 'Architektura, planowanie, badania.']],
  ['nordic', 'columns', 'left', 'left', 'side', 'plain', 'under', 'list', 'side', 'square', ['manrope', 'manrope'], '#3f5c74', { size: 9.2, side: 30, gap: 1.15 }, ['Nordic', 'Nordycki'],
    ['A pale grey column, light type and generous gaps. No lines, no boxes.', 'Jasnoszara kolumna, lekkie pismo i duże odstępy. Bez linii i ramek.'],
    ['Design, UX, architecture, start-ups.', 'Projektowanie, UX, architektura, start-upy.']],
  ['quarter', 'columns', 'left', 'quarter', 'head', 'rule', 'right', 'list', 'left', 'portrait', ['bitter', 'source'], '#1f4d3a', { size: 9.6, side: 33 }, ['Corner', 'Narożny'],
    ['A solid corner block with your name, contact data beside it, two columns underneath.', 'Pełny blok w narożniku z nazwiskiem, obok dane kontaktowe, niżej dwie kolumny.'],
    ['Logistics, production, trades.', 'Logistyka, produkcja, zawody techniczne.']],
  ['monogram', 'creative', 'single', 'mono', 'head', 'short', 'left', 'inline', 'left', 'circle', ['lora', 'lora'], '#7a2048', { size: 9.8 }, ['Monogram', 'Monogram'],
    ['Your initials as a mark next to the name, or your photo in the same place.', 'Inicjały jako znak obok nazwiska albo w tym samym miejscu zdjęcie.'],
    ['Personal brands, freelancers, advisers.', 'Marka osobista, wolni strzelcy, doradcy.']],
  ['foundry', 'creative', 'single', 'big', 'head', 'block', 'right', 'chips', 'right', 'square', ['archivo', 'archivo'], '#1b1f26', { size: 9.6 }, ['Foundry', 'Odlewnia'],
    ['Heavy letters, solid heading tabs and strong contrast. Hard to overlook in a pile.', 'Ciężkie litery, pełne nagłówki i mocny kontrast. Trudno go przeoczyć w stosie.'],
    ['Production, construction, events, music.', 'Produkcja, budownictwo, eventy, muzyka.']],
  ['signal', 'creative', 'right', 'big', 'side', 'bar', 'under', 'chips', 'right', 'rounded', ['bitter', 'figtree'], '#c22f45', { size: 9.4, side: 32 }, ['Signal', 'Sygnał'],
    ['An oversized name with a colour stroke under it and a side column for the facts.', 'Bardzo duże nazwisko z barwną kreską i boczna kolumna na fakty.'],
    ['Graphic design, social media, fashion.', 'Grafika, media społecznościowe, moda.']],
  ['frame', 'creative', 'single', 'frame', 'head', 'lines', 'right', 'inline', 'left', 'circle', ['garamond', 'garamond'], '#2f4a6d', { size: 11, margin: 21 }, ['Frame', 'W ramce'],
    ['A thin frame around the page, broken at the top by your name.', 'Cienka ramka wokół strony, przerwana u góry nazwiskiem.'],
    ['Art, crafts, gastronomy, weddings.', 'Sztuka, rzemiosło, gastronomia, śluby.']],
  ['scholar', 'academic', 'single', 'center', 'head', 'caps', 'left', 'inline', 'right', 'portrait', ['garamond', 'garamond'], '#1b1f26', { size: 11.2, margin: 20, heading: 'auto' }, ['Scholar', 'Naukowy'],
    ['The long academic CV: years in the left column, small capitals, room for publications.', 'Długie CV naukowe: lata w lewej kolumnie, kapitaliki, miejsce na publikacje.'],
    ['Doctoral candidates, researchers, lecturers.', 'Doktoranci, badacze, wykładowcy.']],
  ['faculty', 'academic', 'single', 'split', 'head', 'over', 'under', 'inline', 'left', 'portrait', ['serif', 'source'], '#5a2a6e', { size: 10, accent: '#6a1b2a' }, ['Faculty', 'Uczelniany'],
    ['Serif headings over clean body text, with contact data set opposite the name.', 'Szeryfowe nagłówki nad czystym tekstem, dane kontaktowe naprzeciw nazwiska.'],
    ['Teachers, universities, grant applications.', 'Nauczyciele, uczelnie, wnioski o granty.']],
  ['compact', 'ats', 'single', 'split', 'head', 'rule', 'right', 'inline', 'right', 'square', ['source', 'source'], '#24507a', { size: 9, leading: 1.3, margin: 12, gap: 0.75 }, ['Compact', 'Zwarty'],
    ['Small margins and tight lines: a long career on one page, still readable.', 'Małe marginesy i zwarte wiersze: długa kariera na jednej stronie, nadal czytelna.'],
    ['Many jobs, one page.', 'Wiele stanowisk i jedna strona.']],
  ['plain', 'ats', 'single', 'left', 'head', 'plain', 'under', 'inline', 'right', 'portrait', ['inter', 'inter'], '#1b1f26', { size: 9.6 }, ['Plain ATS', 'Prosty ATS'],
    ['No lines, no colour, no columns. Only text in the order a parser expects.', 'Bez linii, kolorów i kolumn. Sam tekst w kolejności, jakiej oczekuje parser.'],
    ['Online application forms and job portals.', 'Formularze online i portale z ofertami.']],
  ['office', 'ats', 'single', 'left', 'head', 'block', 'right', 'inline', 'right', 'portrait', ['public', 'public'], '#33475b', { size: 9.6 }, ['Office', 'Biurowy'],
    ['One column with shaded heading bars that make the sections easy to find.', 'Jedna kolumna z cieniowanymi belkami nagłówków, dzięki którym łatwo znaleźć sekcję.'],
    ['Administration, banking, public sector.', 'Administracja, bankowość, sektor publiczny.']],
];

export const TEMPLATES: TemplateInfo[] = ROWS.map(([id, group, layout, head, contacts, heading, entry, tags, place, photoShape, fonts, accent, look, names, blurb, best]) => ({
  id, group, layout, head, contacts, heading, entry, tags, photo: { place, shape: photoShape }, look: { headFont: fonts[0], font: fonts[1], accent, ...look },
  name: { en: names[0], pl: names[1] }, blurb: { en: blurb[0], pl: blurb[1] }, best: { en: best[0], pl: best[1] },
}));

export const templateInfo = (id: TemplateId): TemplateInfo => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
const ownInfo = (own: Own): TemplateInfo => ({
  id: 'own', group: 'modern', layout: own.layout, head: 'own', contacts: own.contacts, heading: 'plain', entry: own.entry, tags: own.layout === 'single' && !own.points ? 'inline' : 'list',
  photo: { place: 'left', shape: own.photoRound ? 'circle' : 'square' }, look: {},
  name: { en: 'As in your file', pl: 'Jak w Twoim pliku' }, blurb: { en: '', pl: '' }, best: { en: '', pl: '' },
});
export const infoOf = (s: Settings): TemplateInfo => (s.template === 'own' && s.own ? ownInfo(s.own) : templateInfo(s.template));
export const isSafe = (t: TemplateInfo) => t.layout === 'single';

export function templateSettings(id: TemplateId, base: Settings = DEFAULT_SETTINGS): Settings {
  const d = DEFAULT_SETTINGS;
  const { format, dates, levels, numbers, own } = base;
  if (id === 'own' && own) return { ...d, ...own.base, format, dates, levels, numbers, own, template: 'own' };
  return { ...d, format, dates, levels, numbers, own, ...templateInfo(id).look, template: id };
}
