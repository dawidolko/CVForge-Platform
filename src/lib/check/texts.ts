/* What each rule says: the finding and why it matters. {text} is the place, {note} a number or date found there.
   GENERAL: Names for the open list of all rules, where the finding itself would need a place or a number. */
import type { Locale } from '../model';
import type { Area } from './types';

export const AREA_TEXT: Record<Locale, Record<Area, [name: string, what: string]>> = {
  en: {
    machine: ['Reading by machines', 'Whether recruiting software finds your name, contact data and sections in the right order.'], complete: ['Completeness', 'Whether everything a recruiter looks for is there.'],
    experience: ['Experience', 'Dates, order, gaps and what your points say.'], language: ['Language', 'Empty phrases, spelling and typography.'], form: ['Form', 'Length, type size, margins and contrast.'], privacy: ['Privacy', 'Data that has no place in a CV.'],
  },
  pl: {
    machine: ['Odczyt maszynowy', 'Czy program do rekrutacji znajdzie nazwisko, kontakt i sekcje we właściwej kolejności.'], complete: ['Kompletność', 'Czy jest wszystko, czego szuka rekruter.'],
    experience: ['Doświadczenie', 'Daty, kolejność, przerwy i to, co mówią punkty.'], language: ['Język', 'Puste zwroty, pisownia i typografia.'], form: ['Forma', 'Długość, wielkość pisma, marginesy i kontrast.'], privacy: ['Prywatność', 'Dane, których w CV być nie powinno.'],
  },
};

type T = [en: string, enWhy: string, pl: string, plWhy: string];
export const RULE_TEXT: Record<string, T> = {
  columns: ['The template has two columns', 'Some recruiting systems read straight across the page and mix the columns. For online forms choose a one-column template; for an e-mail to a person two columns are fine.', 'Szablon ma dwie kolumny', 'Część systemów czyta w poprzek strony i miesza kolumny. Do formularzy online wybierz szablon jednokolumnowy; w mailu do człowieka dwie kolumny nie szkodzą.'],
  name: ['Your name is missing', 'Without it the application cannot be filed.', 'Brakuje imienia i nazwiska', 'Bez nich nie da się przypisać zgłoszenia.'],
  email: ['There is no e-mail address', 'It is the first thing a system extracts and the usual way to invite you.', 'Brakuje adresu e-mail', 'System wyciąga go w pierwszej kolejności, a zaproszenia zwykle przychodzą mailem.'],
  'email-shape': ['“{text}” is not a complete e-mail address', 'A message sent there will not arrive.', '„{text}” nie jest pełnym adresem e-mail', 'Wiadomość pod taki adres nie dojdzie.'],
  phone: ['There is no phone number', 'Many recruiters call first.', 'Brakuje numeru telefonu', 'Wielu rekruterów najpierw dzwoni.'],
  'phone-shape': ['The phone number has an unusual length', 'Count the digits: one missing digit means no call.', 'Numer telefonu ma nietypową długość', 'Policz cyfry: jedna brakująca oznacza brak telefonu.'],
  symbols: ['A symbol stands in the text', 'Pictograms often turn into question marks when the text is extracted.', 'W tekście jest symbol graficzny', 'Po odczytaniu tekstu piktogramy często zamieniają się w znaki zapytania.'],
  headings: ['“{text}” is an unusual section name', 'Systems look for known headings such as Work experience. A clever name can hide the whole section.', '„{text}” to nietypowa nazwa sekcji', 'Systemy szukają znanych nagłówków, np. Doświadczenie zawodowe. Pomysłowa nazwa może ukryć całą sekcję.'],
  spaced: ['Letters are spaced out by hand', 'Read by a machine, “C V” is two words. Leave spacing to the template.', 'Litery rozsunięte spacjami', 'Dla maszyny „C V” to dwa słowa. Odstępy zostaw szablonowi.'],
  levels: ['Skill levels are only a drawing', 'Dots and bars leave no text behind and “4 of 5” means nothing to a reader.', 'Poziom umiejętności jest tylko rysunkiem', 'Kropki i paski nie zostawiają tekstu, a „4 z 5” nic nie mówi czytelnikowi.'],
  'bad-link': ['“{text}” does not open as a link', 'Write the address without spaces, for example linkedin.com/in/name.', '„{text}” nie zadziała jako link', 'Podaj adres bez spacji, np. linkedin.com/in/nazwa.'],
  title: ['There is no job title under your name', 'It tells in one second what you apply for, and it is the strongest match with the advert.', 'Pod nazwiskiem brakuje stanowiska', 'W sekundę mówi, o co się ubiegasz, i najmocniej łączy CV z ogłoszeniem.'],
  'no-summary': ['There is no profile at the top', 'Three sentences on your trade, years and goal help the reader decide to read on.', 'Brakuje podsumowania na początku', 'Trzy zdania o zawodzie, stażu i celu pomagają zdecydować, czy czytać dalej.'],
  'short-summary': ['The profile is very short ({note} characters)', 'Add your trade, the number of years, the setting and what you look for.', 'Podsumowanie jest bardzo krótkie (znaków: {note})', 'Dopisz zawód, staż, środowisko pracy i to, czego szukasz.'],
  'long-summary': ['The profile is long ({note} characters)', 'Above 800 characters it is usually skipped. Move the details to the jobs they belong to.', 'Podsumowanie jest długie (znaków: {note})', 'Powyżej 800 znaków zwykle się je pomija. Szczegóły przenieś do właściwych stanowisk.'],
  'no-experience': ['No work experience, project or volunteering', 'Without paid work show a project, placement or volunteering in the same form: what, when, with what effect.', 'Brak doświadczenia, projektu i wolontariatu', 'Bez pracy zarobkowej pokaż projekt, praktyki lub wolontariat w tym samym układzie: co, kiedy, z jakim efektem.'],
  'no-education': ['There is no education section', 'Many forms require it, even as one line.', 'Brakuje wykształcenia', 'Wiele formularzy go wymaga, choćby w jednym wierszu.'],
  'few-skills': ['Few skills listed ({note})', 'Five to fifteen concrete tools, permits and methods let a search find you.', 'Mało umiejętności ({note})', 'Od pięciu do piętnastu konkretnych narzędzi, uprawnień i metod pozwala Cię wyszukać.'],
  'many-skills': ['A very long list of skills ({note})', 'The important ones drown. Keep those the advert asks for.', 'Bardzo długa lista umiejętności ({note})', 'Najważniejsze giną w tłumie. Zostaw te, o które prosi ogłoszenie.'],
  'double-skill': ['“{text}” is listed twice', 'It looks like a missed correction.', '„{text}” występuje dwa razy', 'Wygląda to na przeoczenie.'],
  'no-languages': ['There are no languages', 'If you know one besides your own, add it with a level.', 'Brakuje języków', 'Jeśli znasz język obcy, dodaj go z poziomem.'],
  'language-level': ['{text}: no level given', 'A step from A1 to C2 is clearer than “good”.', '{text}: brak poziomu', 'Stopień od A1 do C2 mówi więcej niż „dobry”.'],
  town: ['No town in the contact data', 'Recruiters check commuting distance. The town is enough.', 'Brak miejscowości w kontakcie', 'Rekruterzy sprawdzają odległość dojazdu. Wystarczy nazwa miejscowości.'],
  placeholder: ['A sample text was left: {text}', 'Replace it with your own data before sending.', 'Został tekst przykładowy: {text}', 'Przed wysłaniem wpisz własne dane.'],
  'empty-entry': ['There is an empty entry', 'It leaves a gap on the sheet.', 'Jeden z wpisów jest pusty', 'Zostawia lukę na kartce.'],
  'no-clause': ['There is no consent clause', 'Employers in Poland often ask for one.', 'Brakuje klauzuli o danych osobowych', 'Przepisy pozwalają przetwarzać podstawowe dane bez niej, ale wielu pracodawców w Polsce nadal o nią prosi.'],
  'foreign-clause': ['The consent clause is in another language', 'A Polish clause under an English CV is usually not needed.', 'Klauzula jest w innym języku niż CV', 'Pod polskim CV wstaw polską klauzulę.'],
  'no-dates': ['{text}: no dates', 'A job without dates looks like something to hide, and systems cannot count your years.', '{text}: brak dat', 'Stanowisko bez dat budzi pytania, a system nie policzy stażu.'],
  'bad-date': ['A date cannot be read: {note}', 'Use a month and a year, for example 03.2022.', 'Nie da się odczytać daty: {note}', 'Podaj miesiąc i rok, np. 03.2022.'],
  'no-end': ['{text}: no end date', 'Add it, or mark that you still work there.', '{text}: brak daty końcowej', 'Uzupełnij ją albo zaznacz, że praca nadal trwa.'],
  reversed: ['The end comes before the start: {note}', 'The dates seem to be swapped.', 'Koniec jest przed początkiem: {note}', 'Wygląda na zamienione daty.'],
  future: ['A date lies in the future: {note}', 'Check the year.', 'Data z przyszłości: {note}', 'Sprawdź rok.'],
  gap: ['A gap of {note} months before this job', 'You need not explain it here, but expect the question. A course, care work or travel can be one honest line.', 'Przerwa przed tym stanowiskiem (miesięcy: {note})', 'Nie musisz jej tu tłumaczyć, ale pytanie padnie. Kurs, opieka lub wyjazd to jedna uczciwa linia.'],
  overlap: ['{text} overlaps with another job', 'If you worked in both places, fine. If not, correct the dates.', '{text} nakłada się na inną pracę', 'Jeśli to były dwie prace naraz, w porządku. Jeśli nie, popraw daty.'],
  order: ['The jobs are not in order', 'Readers expect the newest first and may miss it lower down.', 'Stanowiska nie są po kolei', 'Czytelnik oczekuje najnowszego na górze i niżej może go nie zauważyć.'],
  'no-bullets': ['{text}: no description', 'A title alone does not say what you did. Add two to five points.', '{text}: brak opisu', 'Sama nazwa nie mówi, co było robione. Dodaj od dwóch do pięciu punktów.'],
  'one-bullet': ['{text}: only one point', 'Recent jobs deserve two or more.', '{text}: tylko jeden punkt', 'Ostatnie stanowiska zasługują na dwa lub więcej.'],
  'many-bullets': ['{note} points under one job', 'Keep the five that fit the advert best.', 'Punktów pod jednym stanowiskiem: {note}', 'Zostaw pięć najbliższych ogłoszeniu.'],
  'long-bullet': ['A point of {note} characters', 'One point, one thought, at most two lines. Split it.', 'Punkt ma {note} znaków', 'Jeden punkt to jedna myśl, najwyżej dwa wiersze. Podziel go.'],
  'short-bullet': ['“{text}” says very little', 'Add how much, how often or with what effect.', '„{text}” mówi bardzo mało', 'Dodaj, ile, jak często lub z jakim skutkiem.'],
  'no-verb': ['The point starts with “{text}”, not with an action', 'A verb such as “introduced” or “served” shows what you did.', 'Punkt zaczyna się od „{text}”, a nie od czynności', 'Czasownik, np. „wprowadziłem” lub „obsługiwałam”, pokazuje, co było Twoją pracą.'],
  'no-number': ['{text}: no number at all', 'One honest figure (people, orders, time, area) makes the whole job easier to imagine.', '{text}: ani jednej liczby', 'Jedna uczciwa liczba (osoby, zamówienia, czas, metry) pozwala wyobrazić sobie tę pracę.'],
  tense: ['{text}: a past job in the present tense', 'It reads as if you still worked there. Past jobs take the past tense.', '{text}: dawna praca w czasie teraźniejszym', 'Brzmi to tak, jakby praca nadal trwała. Dawne stanowiska opisuj w czasie przeszłym.'],
  'no-company': ['{text}: no employer', 'Write the company, or its trade if the name must stay private.', '{text}: brak pracodawcy', 'Podaj firmę albo jej branżę, jeśli nazwy nie możesz ujawnić.'],
  'no-role': ['{text}: no position', 'A search looks for the title of the job first.', '{text}: brak stanowiska', 'Wyszukiwanie zaczyna się od nazwy stanowiska.'],
  'date-style': ['Dates are written in {note} different ways', 'One form everywhere looks careful and is read without mistakes.', 'Daty zapisane na różne sposoby ({note})', 'Jeden zapis wygląda starannie i jest odczytywany bez błędów.'],
  'same-start': ['{note} points start with “{text}”', 'Vary the opening verbs; each should name a different action.', 'Od „{text}” zaczynają się punkty w liczbie {note}', 'Zmień czasowniki otwierające; każdy powinien nazywać inną czynność.'],
  cliche: ['“{text}” is an empty phrase', 'Everyone writes it and nobody can check it. Replace it with a fact that proves it.', '„{text}” to pusty zwrot', 'Pisze go każdy i nikt go nie sprawdzi. Zastąp go faktem, który to pokazuje.'],
  weak: ['“{text}” hides what you did', 'Name the action and its size instead.', '„{text}” ukrywa, co było robione', 'Nazwij czynność i jej skalę.'],
  passive: ['Passive voice: “{text}”', 'The reader does not learn that it was you.', 'Strona bierna: „{text}”', 'Czytelnik nie dowie się, że to Twoja zasługa.'],
  'first-person': ['“{text}” in a point', 'In points the person is understood. Leave the pronoun out.', '„{text}” w punkcie', 'W punktach osoba jest oczywista. Zaimek można pominąć.'],
  repeats: ['“{text}” appears {note} times', 'Use a synonym or merge two points.', '„{text}” pojawia się wielokrotnie ({note})', 'Użyj synonimu albo połącz dwa punkty.'],
  'double-word': ['A doubled word: “{text}”', 'A typing slip that a spelling check often misses.', 'Powtórzone słowo: „{text}”', 'Literówka, którą korekta często pomija.'],
  typo: ['Spelling: “{text}”', 'Spelling mistakes are a common reason to put a CV aside.', 'Pisownia: „{text}”', 'Błędy językowe to częsty powód odłożenia CV.'],
  brand: ['The product is spelled differently: “{text}”', 'In technical jobs readers notice it at once.', 'Nazwę produktu pisze się inaczej: „{text}”', 'W branży technicznej widać to od razu.'],
  spaces: ['Doubled spaces', 'They show as holes in the line.', 'Podwójne spacje', 'Widać je jako dziury w wierszu.'],
  punctuation: ['A space is missing or extra near “{text}”', 'No space before a comma, one after it.', 'Brak spacji lub zbędna spacja przy „{text}”', 'Przed przecinkiem bez spacji, po nim jedna.'],
  quotes: ['Straight quotation marks', 'Polish text uses „these” marks.', 'Proste cudzysłowy', 'W polskim tekście stosuje się „takie” znaki.'],
  dash: ['A hyphen is used as a dash', 'Between words use the longer dash.', 'Łącznik zamiast myślnika', 'Między wyrazami stosuje się dłuższą kreskę.'],
  orphans: ['Single letters can end a line', 'Polish typography keeps them with the next word.', 'Pojedyncze litery mogą zostać na końcu wiersza (miejsc: {note})', 'Przyjęło się nie zostawiać „i”, „w”, „z” na końcu wiersza. Poprawka wstawi twarde spacje.'],
  'long-sentence': ['A sentence of {note} words', 'Above 30 words the reader loses the thread. Cut it in two.', 'Zdanie ma wiele słów: {note}', 'Powyżej 30 słów czytelnik gubi wątek. Podziel je na dwa.'],
  'full-stops': ['Some points end with a full stop, some do not ({note})', 'Choose one way; without is more common.', 'Część punktów kończy się kropką, część nie ({note})', 'Wybierz jeden sposób; częściej pisze się bez kropek.'],
  capitals: ['A phrase in capital letters: {text}', 'It reads as shouting and slows the eye.', 'Fragment wielkimi literami: {text}', 'Czyta się go wolniej i brzmi jak krzyk.'],
  exclamation: ['An exclamation mark', 'A CV states facts calmly.', 'Wykrzyknik', 'CV spokojnie podaje fakty.'],
  lowercase: ['A point starts with a small letter: “{text}”', 'Start every point the same way.', 'Punkt zaczyna się małą literą: „{text}”', 'Zaczynaj wszystkie punkty tak samo.'],
  pages: ['The CV has {note} pages', 'Two are enough for almost everyone outside academia. Shorten jobs older than ten years.', 'CV ma za dużo stron: {note}', 'Poza nauką dwie wystarczą prawie każdemu. Skróć stanowiska starsze niż dziesięć lat.'],
  'junior-pages': ['Two pages for about {note} years of work', 'With less than five years one full page works better.', 'Dwie strony przy krótkim stażu (lat: {note})', 'Przy stażu poniżej pięciu lat lepiej działa jedna pełna strona.'],
  thin: ['Only {note} words', 'A nearly empty page looks unfinished. Describe tasks and results.', 'Bardzo mało treści (słów: {note})', 'Prawie pusta strona wygląda na niedokończoną. Opisz zadania i efekty.'],
  'small-type': ['The text is {note} pt', 'Below 9 pt it is hard to read on paper.', 'Tekst ma {note} pt', 'Poniżej 9 pt trudno go czytać na papierze.'],
  margins: ['Margins of {note} mm', 'Many printers cut off what is closer than 10 mm to the edge.', 'Marginesy mają {note} mm', 'Wiele drukarek ucina to, co jest bliżej niż 10 mm od krawędzi.'],
  leading: ['Lines are very tight ({note})', 'Give them room: at least 1.3.', 'Wiersze są bardzo ciasne ({note})', 'Daj im miejsce: co najmniej 1,3.'],
  contrast: ['Weak contrast ({note}:1)', 'Pale text disappears in a grey printout.', 'Słaby kontrast ({note}:1)', 'Blady tekst zniknie na szarym wydruku.'],
  'photo-abroad': ['There is a photo on an English CV', 'In the United Kingdom, Ireland and the United States leave it out; in Poland and Germany it is common.', 'Zdjęcie na angielskim CV', 'W Wielkiej Brytanii, Irlandii i USA zdjęcia się nie daje.'],
  'mail-name': ['The e-mail address sounds private', 'Set up a free address with your first and last name.', 'Adres e-mail brzmi prywatnie', 'Załóż bezpłatny adres z imieniem i nazwiskiem.'],
  'long-link': ['The link can be shorter', 'Without https:// and extra marks it is easier to retype from paper.', 'Link może być krótszy', 'Bez https:// i zbędnych znaków łatwiej go przepisać z kartki.'],
  pesel: ['A PESEL number is in the CV', 'It is enough to steal an identity. An employer asks for it only after hiring.', 'W CV jest numer PESEL', 'Wystarczy do kradzieży tożsamości. Pracodawca pyta o niego dopiero przy zatrudnieniu.'],
  'id-number': ['This looks like a document number: {text}', 'Never put an ID or passport number in a CV.', 'To wygląda na numer dokumentu: {text}', 'Numeru dowodu ani paszportu nie podaje się w CV.'],
  iban: ['This looks like a bank account number', 'It is not needed until you are hired.', 'To wygląda na numer konta', 'Będzie potrzebny dopiero po zatrudnieniu.'],
  birth: ['Date of birth or age', 'You do not have to give it; it can invite judging by age.', 'Data urodzenia lub wiek', 'Pracodawca może o nią poprosić, ale w CV nie jest konieczna i skłania do oceny po wieku.'],
  marital: ['Marital status: “{text}”', 'It has nothing to do with the job and the employer may not ask.', 'Stan cywilny: „{text}”', 'Nie ma związku z pracą, a pracodawca nie może o niego pytać.'],
  family: ['Family details: “{text}”', 'Leave them out; they protect nobody and can harm you.', 'Dane o rodzinie: „{text}”', 'Pomiń je. Pracodawca nie może wymagać ich w rekrutacji.'],
  belief: ['Beliefs: “{text}”', 'Religion and politics are specially protected data.', 'Przekonania: „{text}”', 'Wyznanie i poglądy to dane szczególnie chronione.'],
  health: ['Health: “{text}”', 'Health data are specially protected. Mention them only if you want a right that depends on them.', 'Zdrowie: „{text}”', 'Dane o zdrowiu są szczególnie chronione. Podaj je tylko wtedy, gdy wynika z nich uprawnienie, z którego chcesz skorzystać.'],
  street: ['A full home address', 'The town is enough. Copies of a CV travel far.', 'Pełny adres zamieszkania', 'Wystarczy miejscowość. Kopie CV trafiają w wiele miejsc.'],
  salary: ['A salary figure: “{text}”', 'It weakens your position before the talk. Give it only where the form asks.', 'Kwota wynagrodzenia: „{text}”', 'Osłabia pozycję przed rozmową. Podaj ją tylko tam, gdzie prosi o to formularz.'],
  'third-party': ['{text}: contact data of another person', 'You need their consent. “References on request” is enough.', '{text}: dane kontaktowe innej osoby', 'Potrzebujesz jej zgody. Wystarczy „referencje na życzenie”.'],
};
export const say = (rule: string, lang: Locale, hit: { text?: string; note?: string }): { title: string; why: string } => {
  const t = RULE_TEXT[rule];
  const text = (hit.text ?? '').length > 48 ? `${hit.text!.slice(0, 46)}…` : hit.text ?? '';
  const put = (s: string) => s.replace('{text}', text).replace('{note}', hit.note ?? '').trim();
  return lang === 'pl' ? { title: put(t[2]), why: t[3] } : { title: put(t[0]), why: t[1] };
};

const GENERAL: Record<string, [en: string, pl: string]> = {
  'email-shape': ['The e-mail address is incomplete', 'Adres e-mail jest niepełny'], headings: ['An unusual section name', 'Nietypowa nazwa sekcji'], 'bad-link': ['A link that does not open', 'Link, który nie działa'],
  'double-skill': ['A skill listed twice', 'Umiejętność wpisana dwa razy'], gap: ['A long gap between jobs', 'Długa przerwa między pracami'], overlap: ['Two jobs overlap', 'Dwie prace nakładają się w czasie'],
  'many-bullets': ['Too many points under one job', 'Za dużo punktów pod jednym stanowiskiem'], 'long-bullet': ['A very long point', 'Bardzo długi punkt'], 'short-bullet': ['A point that says very little', 'Punkt, który mówi bardzo mało'],
  'no-verb': ['A point that does not start with an action', 'Punkt nie zaczyna się od czynności'], 'date-style': ['Dates written in several ways', 'Daty zapisane na różne sposoby'], 'same-start': ['Many points start with the same word', 'Wiele punktów zaczyna się tym samym słowem'],
  cliche: ['An empty phrase', 'Pusty zwrot'], weak: ['A phrase that hides what you did', 'Zwrot, który ukrywa, co było robione'], passive: ['Passive voice', 'Strona bierna'], 'first-person': ['First person in a point', 'Zaimek „ja” w punkcie'],
  repeats: ['One word repeated many times', 'Jedno słowo powtórzone wiele razy'], 'double-word': ['The same word twice in a row', 'To samo słowo dwa razy z rzędu'], typo: ['A common misspelling', 'Częsty błąd w pisowni'], brand: ['The name of a product written wrongly', 'Źle zapisana nazwa produktu'],
  punctuation: ['A missing or extra space by a punctuation mark', 'Brak spacji lub zbędna spacja przy znaku przestankowym'], 'long-sentence': ['A very long sentence', 'Bardzo długie zdanie'], lowercase: ['A point starts with a small letter', 'Punkt zaczyna się małą literą'],
  pages: ['Too many pages', 'Za dużo stron'], 'junior-pages': ['Two pages for a short career', 'Dwie strony przy krótkim stażu'], thin: ['Very little text', 'Bardzo mało treści'], 'small-type': ['Type that is too small', 'Za małe pismo'], margins: ['Margins that are too narrow', 'Za wąskie marginesy'],
  marital: ['Marital status', 'Stan cywilny'], family: ['Details of the family', 'Dane o rodzinie'], belief: ['Beliefs', 'Przekonania'], health: ['Information about health', 'Informacje o zdrowiu'], salary: ['A salary figure', 'Kwota wynagrodzenia'],
};
export const sayAll = (rule: string, lang: Locale): { title: string; why: string } => {
  const [en, enWhy, pl, plWhy] = RULE_TEXT[rule];
  const bare = (s: string) => s.replace(/^\{text\}: /, '').replace(/: \{(text|note)\}$/, '').replace(/ ?\([^)]*\{note\}[^)]*\)/, '');
  const title = GENERAL[rule]?.[lang === 'pl' ? 1 : 0] ?? bare(lang === 'pl' ? pl : en);
  return { title: title[0].toUpperCase() + title.slice(1), why: lang === 'pl' ? plWhy : enWhy };
};
