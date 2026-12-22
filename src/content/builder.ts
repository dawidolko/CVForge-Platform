/* Every word of the builder, kept in pairs so English and Polish stay in step. */
import type { Locale } from '@/lib/model';

export const BUILDER_META = {
  en: { title: 'CV builder: live preview and ATS view | CVForge', description: 'Full-screen CV builder with a live A4 preview, parser view, job match, cover letter and PDF or DOCX export. No account.' },
  pl: { title: 'Kreator CV z podglądem i widokiem ATS | CVForge', description: 'Pełnoekranowy kreator CV: podgląd A4 na żywo, widok parsera, dopasowanie do ogłoszenia, list motywacyjny, PDF i DOCX.' },
};

const S = {
  h1: ['CV builder', 'Kreator CV'], home: ['Home page', 'Strona główna'], other: ['Polski', 'English'],
  toDark: ['Switch to dark theme', 'Włącz ciemny motyw'], toLight: ['Switch to light theme', 'Włącz jasny motyw'],
  undo: ['Undo', 'Cofnij'], redo: ['Redo', 'Ponów'],
  saved: ['Saved on this device', 'Zapisane na tym urządzeniu'], saving: ['Saving…', 'Zapisywanie…'], notSaved: ['Not saved: the browser blocks storage', 'Niezapisane: przeglądarka blokuje pamięć'],
  version: ['CV version', 'Wersja CV'], manage: ['Manage CVs', 'Zarządzaj CV'], newCv: ['New empty CV', 'Nowe puste CV'], newSample: ['New with sample data', 'Nowe z przykładowymi danymi'],
  duplicate: ['Duplicate', 'Powiel'], rename: ['Rename', 'Zmień nazwę'], del: ['Delete', 'Usuń'], copySuffix: ['(copy)', '(kopia)'], name: ['Name of this version', 'Nazwa tej wersji'],
  confirmDelete: ['Delete “:name”? You can bring it back with Undo.', 'Usunąć „:name”? Możesz to cofnąć przyciskiem Cofnij.'], cancel: ['Cancel', 'Anuluj'], save: ['Save', 'Zapisz'], close: ['Close', 'Zamknij'],
  sampleName: ['Sample CV', 'Przykładowe CV'], emptyName: ['New CV', 'Nowe CV'],
  sampleNotice: ['You are looking at sample data.', 'To są przykładowe dane.'], startEmpty: ['Start with an empty CV', 'Zacznij od pustego CV'],
  sections: ['Sections', 'Sekcje'], contact: ['Contact', 'Kontakt'], clause: ['Consent clause', 'Klauzula RODO'], letter: ['Cover letter', 'List motywacyjny'], match: ['Job match', 'Dopasowanie'], design: ['Design', 'Wygląd'],
  addSection: ['Add own section', 'Dodaj własną sekcję'], sectionName: ['Section heading', 'Nagłówek sekcji'], ownSection: ['New section', 'Nowa sekcja'], removeSection: ['Remove this section', 'Usuń tę sekcję'],
  hide: ['Hide :name on the CV', 'Ukryj sekcję :name w CV'], show: ['Show :name on the CV', 'Pokaż sekcję :name w CV'], drag: ['Move :name. Use arrow keys.', 'Przesuń: :name. Użyj strzałek.'], hiddenNote: ['This section is hidden on the CV.', 'Ta sekcja jest ukryta w CV.'],
  moveUp: ['Move up', 'W górę'], moveDown: ['Move down', 'W dół'], remove: ['Remove', 'Usuń'], add: ['Add', 'Dodaj'],
  fullName: ['Full name', 'Imię i nazwisko'], jobTitle: ['Job title', 'Stanowisko'], email: ['E-mail', 'E-mail'], phone: ['Phone', 'Telefon'], location: ['Town or city', 'Miejscowość'], website: ['Website', 'Strona WWW'], linkedin: ['LinkedIn', 'LinkedIn'], github: ['GitHub', 'GitHub'],
  summaryLabel: ['Profile, 3 to 4 sentences', 'Podsumowanie, 3–4 zdania'], role: ['Position', 'Stanowisko'], company: ['Employer', 'Pracodawca'], from: ['From', 'Od'], to: ['To', 'Do'], current: ['I work here now', 'Pracuję tu obecnie'],
  duties: ['What you did, one point per line', 'Co robiłeś, jeden punkt w linii'], course: ['Course or degree', 'Kierunek lub tytuł'], school: ['School', 'Szkoła'], note: ['Note', 'Uwagi'],
  projectName: ['Project name', 'Nazwa projektu'], link: ['Link', 'Link'], projectDesc: ['What it is and what it achieved', 'Czym jest i co dał'],
  skill: ['Skill', 'Umiejętność'], level: ['Level, 1 to 5', 'Poziom, 1–5'], language: ['Language', 'Język'], languageLevel: ['Level, e.g. B2', 'Poziom, np. B2'],
  lines: ['One point per line', 'Jeden punkt w linii'], clauseLabel: ['Clause printed at the bottom', 'Klauzula drukowana na dole'], clauseInsert: ['Insert the Polish example', 'Wstaw przykładową klauzulę'], clauseGuide: ['Where the wording comes from', 'Skąd bierze się treść'],
  addEntry: ['Add position', 'Dodaj stanowisko'], addSchool: ['Add school', 'Dodaj szkołę'], addProject: ['Add project', 'Dodaj projekt'], addSkill: ['Add skill', 'Dodaj umiejętność'], addLanguage: ['Add language', 'Dodaj język'], untitled: ['Untitled entry', 'Wpis bez nazwy'],
  coach: ['Line coach', 'Trener punktów'], coachOk: ['Reads well', 'Dobry punkt'], coachLine: ['Line :n', 'Linia :n'],
  issueVerb: ['start with a verb', 'zacznij od czasownika'], issueNumber: ['add a number', 'dodaj liczbę'], issueLong: ['too long, split it', 'za długi, podziel'], issueShort: ['say a bit more', 'dopowiedz więcej'], issuePlaceholder: ['fill in the [blank]', 'uzupełnij [lukę]'],
  pattern: ['Add a pattern to fill in', 'Dodaj wzór do uzupełnienia'], patternPick: ['Choose a pattern…', 'Wybierz wzór…'],
  template: ['Template', 'Szablon'], safe: ['Reads cleanly', 'Czytelny dla ATS'], styled: ['For human readers', 'Dla człowieka'], accent: ['Accent colour', 'Kolor akcentu'], fonts: ['Font pair', 'Para krojów'],
  grotesk: ['Grotesque', 'Bezszeryfowy'], book: ['Book serif', 'Książkowy'], editorial: ['Editorial', 'Redakcyjny'], press: ['Press', 'Drukarski'],
  density: ['Density', 'Gęstość'], compact: ['Tight', 'Ciasno'], normal: ['Normal', 'Normalnie'], airy: ['Airy', 'Luźno'], textSize: ['Text size', 'Rozmiar tekstu'],
  pages: ['Length', 'Długość'], onePage: ['1 page', '1 strona'], twoPages: ['2 pages', '2 strony'], levels: ['Draw skill levels', 'Rysuj poziomy umiejętności'],
  photo: ['Photo (optional)', 'Zdjęcie (opcjonalne)'], photoAdd: ['Choose a photo', 'Wybierz zdjęcie'], photoRemove: ['Remove photo', 'Usuń zdjęcie'], photoNote: ['Off by default. Parsers ignore it and many countries advise against it.', 'Domyślnie wyłączone. Parsery je pomijają, a w wielu krajach się go nie dodaje.'],
  crop: ['Crop the photo', 'Przytnij zdjęcie'], zoomPhoto: ['Zoom', 'Powiększenie'], horizontal: ['Left and right', 'Lewo i prawo'], vertical: ['Up and down', 'Góra i dół'], usePhoto: ['Use this crop', 'Użyj kadru'], photoFail: ['That file is not a picture.', 'Ten plik nie jest obrazem.'],
  sheet: ['Sheet', 'Arkusz'], robot: ['Robot view', 'Widok robota'], edit: ['Edit', 'Edycja'], export: ['Export', 'Eksport'], preview: ['Preview', 'Podgląd'],
  zoomIn: ['Zoom in', 'Powiększ'], zoomOut: ['Zoom out', 'Pomniejsz'], fit: ['Fit width', 'Dopasuj'], pageCount: [':n of :max pages', 'strony: :n z :max'],
  overflow: ['The content needs more than :max.', 'Treść nie mieści się w: :max.'], squeeze: ['Tighten to fit', 'Ściśnij, by zmieścić'], stillOver: ['Still too long: shorten some points.', 'Nadal za długie: skróć część punktów.'],
  robotIntro: ['The text a parser reads, in its order. Tap a fault to fix it.', 'Tekst, który czyta parser, w jego kolejności. Stuknij błąd, aby go poprawić.'],
  faults: [':n to fix', 'Do poprawy: :n'], noFaults: ['No faults found', 'Nie znaleziono błędów'], empty: ['Nothing typed yet.', 'Nic jeszcze nie wpisano.'], score: ['ATS readiness', 'Gotowość pod ATS'], rules: ['All twelve checks', 'Wszystkie dwanaście reguł'], copy: ['Copy text', 'Kopiuj tekst'], copied: ['Copied', 'Skopiowano'],
  c_contact: ['Contact details: :filled of 3 (e-mail, phone, town)', 'Dane kontaktowe: :filled z 3 (e-mail, telefon, miejscowość)'], c_jobTitle: ['A job title is given', 'Podane stanowisko'], c_summary: ['Profile length: :length characters (aim 150 to 700)', 'Długość podsumowania: :length znaków (cel 150–700)'], c_dates: ['Positions without a start date: :count', 'Stanowiska bez daty rozpoczęcia: :count'], c_bullets: ['Positions described in points: :described of :positions', 'Stanowiska opisane w punktach: :described z :positions'], c_numbers: ['Points with a number: :count (aim 2 or more)', 'Punkty z liczbą: :count (cel: co najmniej 2)'], c_verbs: ['Points opening with a verb: :strong of :total', 'Punkty zaczynające się czasownikiem: :strong z :total'], c_skills: ['Named skills: :count (aim 5 to 18)', 'Wymienione umiejętności: :count (cel 5–18)'], c_layout: ['One text column, no photo', 'Jedna kolumna tekstu, bez zdjęcia'], c_length: ['Words: :count (aim 150 to 750)', 'Liczba słów: :count (cel 150–750)'], c_characters: ['Risky symbols: :count', 'Ryzykowne znaki: :count'], c_placeholders: ['No [blanks] left to fill', 'Brak nieuzupełnionych [luk]'],
  pass: ['passed', 'zaliczone'], warn: ['could be better', 'można lepiej'], fail: ['fails', 'niezaliczone'], fix: ['Fix', 'Popraw'],
  advert: ['Paste the job advert', 'Wklej ogłoszenie o pracę'], advertHint: ['It stays on this device and is saved with this CV version.', 'Zostaje na tym urządzeniu i zapisuje się z tą wersją CV.'], matched: [':n% of the advert’s key words are in your CV', ':n% kluczowych słów ogłoszenia jest w CV'], found: ['Found', 'Znalezione'], missing: ['Missing', 'Brakujące'], addSkillWord: ['Add to skills', 'Dodaj do umiejętności'], addTo: ['Work it into :where', 'Wpleć w: :where'], onlyTrue: ['Add only what is true about you.', 'Dodawaj tylko to, co jest o Tobie prawdą.'], needAdvert: ['Paste a few sentences of the advert to see the match.', 'Wklej kilka zdań ogłoszenia, aby zobaczyć dopasowanie.'],
  w_title: ['job title', 'stanowisko'], w_summary: ['profile', 'podsumowanie'], w_experience: ['experience', 'doświadczenie'], w_education: ['education', 'wykształcenie'], w_projects: ['projects', 'projekty'], w_skills: ['skills', 'umiejętności'], w_languages: ['languages', 'języki'], w_custom: ['own section', 'własna sekcja'],
  city: ['City', 'Miejscowość'], date: ['Date', 'Data'], recipient: ['Recipient', 'Adresat'], letterCompany: ['Company', 'Firma'], subject: ['Subject', 'Dotyczy'], greeting: ['Greeting', 'Powitanie'], body: ['Letter, one paragraph per line', 'Treść, jeden akapit w linii'], closing: ['Closing', 'Zakończenie'], letterStart: ['Insert a pattern to fill in', 'Wstaw wzór do uzupełnienia'],
  pdf: ['PDF (print)', 'PDF (druk)'], docx: ['Word (DOCX)', 'Word (DOCX)'], txt: ['Plain text', 'Zwykły tekst'], jsonResume: ['JSON Resume', 'JSON Resume'], backup: ['Backup of this CV (JSON)', 'Kopia tego CV (JSON)'], tab: ['Open in a new tab', 'Otwórz w nowej karcie'], importTitle: ['Import', 'Import'], importPdf: ['Import a PDF', 'Importuj PDF'], importJson: ['Import JSON', 'Importuj JSON'],
  pdfHint: ['In the print window choose “Save as PDF”.', 'W oknie drukowania wybierz „Zapisz jako PDF”.'], imported: ['Imported as a new version.', 'Zaimportowano jako nową wersję.'], importFailed: ['That file is not a CV this builder understands.', 'Kreator nie rozpoznaje tego pliku jako CV.'], exportFailed: ['The export failed. Try again.', 'Eksport się nie udał. Spróbuj ponownie.'],
  reading: ['Reading the PDF…', 'Czytam PDF…'], pdfFailed: ['No text could be read. A scanned PDF has none.', 'Nie udało się odczytać tekstu. Skan go nie zawiera.'], review: ['Check what was recognised', 'Sprawdź, co rozpoznano'], reviewNote: ['Recognition is a best guess. Tick what to keep, then correct it in the form.', 'Rozpoznawanie to przybliżenie. Zaznacz, co zachować, i popraw w formularzu.'], rawText: ['All text from the file', 'Cały tekst z pliku'], createFrom: ['Create a new CV version', 'Utwórz nową wersję CV'], nothing: ['nothing recognised', 'nic nie rozpoznano'], importedName: ['Imported CV', 'CV z importu'],
  blocked: ['The new tab was blocked by the browser.', 'Przeglądarka zablokowała nową kartę.'], pvPrint: ['Print or save as PDF', 'Drukuj lub zapisz PDF'], pvDownload: ['Download HTML', 'Pobierz HTML'], pvHint: ['Set margins to none.', 'Ustaw brak marginesów.'],
} satisfies Record<string, [string, string]>;

export type Strings = Record<keyof typeof S, string>;
export type StringKey = keyof typeof S;

export const builderStrings = (lang: Locale): Strings =>
  Object.fromEntries(Object.entries(S).map(([key, pair]) => [key, pair[lang === 'en' ? 0 : 1]])) as Strings;

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/:(\w+)/g, (all, key: string) => String(values[key] ?? all));
