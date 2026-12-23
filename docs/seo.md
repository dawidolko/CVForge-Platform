# Search plan

What people type, which page answers it, and what each page says about itself. Phrases come from knowledge of the subject, not from measured volumes; check them against Search Console once the pages are indexed. One phrase has one page, so pages do not compete with each other.

## Polish

| Intent | Phrases | Page |
| --- | --- | --- |
| Make a CV now | kreator cv, kreator cv online, stwórz cv, cv za darmo, kreator cv ze zdjęciem | `/pl/` explains, `/pl/kreator/` is the tool |
| Check a CV I have | sprawdź cv online, analiza cv, test ats, sprawdzanie cv | `/pl/sprawdz-cv/` |
| Find a look | szablony cv, wzory cv do edycji, szablon cv ze zdjęciem, nowoczesne cv | `/pl/szablony/` and a page per template |
| Find a pattern for a job | wzór cv, cv kierowca wzór, cv kucharz, cv sprzedawca, cv mechanik | `/pl/przyklady-cv/` and 24 pages by job |
| Solve a situation | cv bez doświadczenia, cv ze zdjęciem, cv po angielsku, cv na jedną stronę, przerwa w zatrudnieniu w cv, umiejętności w cv przykłady | a guide for each |
| Get a formality right | klauzula rodo cv, zgoda na przetwarzanie danych cv, list motywacyjny wzór, cv ats | a guide for each |

## English

| Intent | Phrases | Page |
| --- | --- | --- |
| Make a CV now | cv maker, free cv maker, cv builder, resume builder free | `/` explains, `/builder/` is the tool |
| Check a CV I have | cv checker, ats resume checker, free cv check | `/cv-checker/` |
| Find a look | cv templates, cv template with photo, ats cv template, academic cv template | `/templates/` and a page per template |
| Find a pattern for a job | cv examples, cook cv example, receptionist cv, mechanic cv | `/examples/` and 24 pages by job |
| Solve a situation | cv with no experience, cv with photo, one page resume, skills for a cv, employment gap cv, cv in english | a guide for each |
| Get a formality right | ats friendly cv, cover letter, polish cv consent clause | a guide for each |

## Rules every page follows

- The phrase comes first in the title (under 60 characters) and stands in the only `h1`; descriptions stay under 155 characters. `tests/export-check.mjs` fails the build otherwise.
- Canonical address, an `hreflang` pair with `x-default`, breadcrumbs, a 1200x630 share picture made from the real templates.
- Structured data only for what is on the page: `WebApplication` on the tools, `ItemList` on the galleries, `Article` and `FAQPage` on guides, `BreadcrumbList` everywhere below the home page. No ratings, because there are none.
- Every page is linked from the navigation, the footer or its gallery, and links on to related pages and to the editor in the right state (`?template=`, `?example=`, `#photo`, `#letter`).
- Addresses of version 2 are unchanged, so no redirects were needed. If one ever changes, leave a static page with a canonical link and a refresh at the old address.
- An example page answers more than the sample itself: words from adverts for the job, vague lines rewritten, and questions (`src/content/trades-*.ts`). The checker page lists every rule with its reason. A page with nothing of its own to say is not added.
- The editor's code is not loaded on content pages; `tests/browser-check.mjs` checks it together with LCP and CLS on a slow phone profile.

## Titles and descriptions

<!-- list -->

### Polish pages

| Address | Title | Description |
| --- | --- | --- |
| `/pl/` | Kreator CV za darmo, ze zdjęciem \| CVForge | Kreator CV, w którym piszesz wprost na kartce: przeciągasz sekcje, dodajesz zdjęcie, wybierasz z 25 szablonów, sprawdzasz błędy i pobierasz PDF lub DOCX. |
| `/pl/kreator/` | Kreator CV online ze zdjęciem \| CVForge | Pisz wprost na kartce, przeciągaj sekcje i punkty, dodaj zdjęcie, wybierz jeden z 25 szablonów i pobierz PDF lub DOCX. Bez konta i wysyłania danych. |
| `/pl/poradniki/` | Poradniki: CV, ATS, list, klauzula \| CVForge | Praktyczne poradniki: jak napisać CV, jak przygotować je pod ATS, jak napisać list motywacyjny i jaką dodać klauzulę. |
| `/pl/poradniki/cv-bez-doswiadczenia/` | CV bez doświadczenia: wzór \| CVForge | Co wpisać w CV, gdy to pierwsza praca: kolejność sekcji, projekty, szkoła, wolontariat i gotowe zdania do dopasowania. |
| `/pl/poradniki/cv-na-jedna-strone/` | CV na jedną stronę: jak zmieścić \| CVForge | Kiedy jedna strona wystarcza, co skreślić najpierw i do jakich granic zmniejszać pismo, marginesy i odstępy. |
| `/pl/poradniki/cv-po-angielsku/` | CV po angielsku: wzór i zwroty \| CVForge | Jak napisać CV po angielsku: nazwy sekcji, tytuły zawodowe, czasowniki, daty, różnice między Wielką Brytanią a USA. |
| `/pl/poradniki/cv-pod-ats/` | CV pod ATS: co czyta system rekrutacyjny \| CVForge | Jak systemy ATS czytają CV, które układy przetrwają odczyt tekstu, jak uczciwie używać słów kluczowych i jak sprawdzić swój plik. |
| `/pl/poradniki/cv-ze-zdjeciem/` | CV ze zdjęciem: zasady i wzory \| CVForge | Kiedy zdjęcie w CV pomaga, a kiedy szkodzi, jak je zrobić w domu, jaki ma mieć rozmiar i szablony z miejscem na zdjęcie. |
| `/pl/poradniki/jak-napisac-cv/` | Jak napisać CV: układ i przykłady \| CVForge | Jak napisać CV krok po kroku: co gdzie umieścić, jak pisać punkty z efektami, długość, zdjęcie i najczęstsze błędy. |
| `/pl/poradniki/klauzula-do-cv/` | Klauzula do CV (RODO): aktualny wzór \| CVForge | Klauzula o przetwarzaniu danych do CV: wzór dla jednej i przyszłych rekrutacji, na jakich przepisach się opiera i kiedy ma znaczenie. |
| `/pl/poradniki/list-motywacyjny/` | List motywacyjny: jak napisać, ze wzorem \| CVForge | List motywacyjny w czterech krótkich akapitach: dlaczego ta praca, co wnosisz z jednym dowodem i jasne zakończenie. Ze wzorem do wypełnienia. |
| `/pl/poradniki/przerwa-w-zatrudnieniu/` | Przerwa w zatrudnieniu w CV \| CVForge | Jak opisać przerwę w pracy: kiedy ją nazwać, gotowe zapisy na urlop rodzicielski, chorobę, naukę i wyjazd oraz czego nie robić. |
| `/pl/poradniki/umiejetnosci-w-cv/` | Umiejętności w CV: przykłady \| CVForge | Konkretne umiejętności do CV dla różnych zawodów, ile ich wpisać, jak podać poziom i które pominąć. |
| `/pl/przyklady-cv/` | Wzór CV dla 24 zawodów, do edycji \| CVForge | Gotowe wzory CV: od pielęgniarki i kierowcy po kucharza, mechanika i studenta, z radami i edycją jednym kliknięciem. |
| `/pl/przyklady-cv/doradca-klienta/` | CV: doradca klienta, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: doradca klienta. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/elektryk/` | CV elektryka: przykład \| CVForge | Przykład CV elektryka: uprawnienia SEP, montaż i pomiary oraz wskazówki do pracy na budowie i w utrzymaniu ruchu. |
| `/pl/przyklady-cv/fryzjer/` | CV: fryzjer, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: fryzjer. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/grafik/` | CV: grafik, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: grafik. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/kelner/` | CV kelnera i kelnerki: przykład \| CVForge | Przykład CV kelnera: liczba gości na zmianie, serwis wina i alergeny oraz wskazówki przy rekrutacji do restauracji. |
| `/pl/przyklady-cv/kierowca/` | CV kierowcy: przykład i wzór \| CVForge | Przykład CV kierowcy: kategorie prawa jazdy, trasy, uprawnienia i wskazówki, co firmy transportowe sprawdzają najpierw. |
| `/pl/przyklady-cv/kierownik-projektu/` | CV kierownika projektu: przykład \| CVForge | Przykład CV kierownika projektu (project managera): budżety, zespoły i efekty oraz wskazówki, jak pokazać wyniki. |
| `/pl/przyklady-cv/ksiegowa/` | CV księgowej: przykład i wzór \| CVForge | Przykład CV księgowej: zamknięcie miesiąca, programy, kwalifikacje i wskazówki, jak opisać pracę w finansach liczbami. |
| `/pl/przyklady-cv/kucharz/` | CV: kucharz, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: kucharz. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/magazynier/` | CV magazyniera: przykład i wzór \| CVForge | Przykład CV magazyniera: tempo kompletacji, uprawnienia na wózki i skanery oraz wskazówki, jak aplikować. |
| `/pl/przyklady-cv/mechanik-samochodowy/` | CV: mechanik samochodowy, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: mechanik samochodowy. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/nauczyciel/` | CV nauczyciela: przykład i wzór \| CVForge | Przykład CV nauczyciela: wyniki uczniów, kwalifikacje i szkolenia oraz wskazówki do rekrutacji w szkole. |
| `/pl/przyklady-cv/osoba-sprzatajaca/` | CV: osoba sprzątająca, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: osoba sprzątająca. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/pielegniarka/` | CV pielęgniarki: przykład \| CVForge | Przykład CV pielęgniarki: oddział, prawo wykonywania zawodu, kursy i umiejętności oraz wskazówki do rekrutacji w ochronie zdrowia. |
| `/pl/przyklady-cv/pracownik-biurowy/` | CV pracownika biurowego: przykład \| CVForge | Przykład CV pracownika biurowego: kalendarze, dokumenty i dostawcy opisane konkretnie oraz wskazówki pod ATS. |
| `/pl/przyklady-cv/pracownik-budowlany/` | CV: pracownik budowlany, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: pracownik budowlany. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/pracownik-ochrony/` | CV: pracownik ochrony, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: pracownik ochrony. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/pracownik-produkcji/` | CV: pracownik produkcji, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: pracownik produkcji. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/programista/` | CV programisty: przykład \| CVForge | Pełny przykład CV programisty: technologie, wyniki w liczbach i wskazówki, czego szukają rekruterzy oraz systemy ATS. |
| `/pl/przyklady-cv/recepcjonistka/` | CV: recepcjonistka, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: recepcjonistka. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/specjalista-ds-hr/` | CV: specjalista ds. hr, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: specjalista ds. hr. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/specjalista-ds-marketingu/` | CV: specjalista ds. marketingu, gotowy wzór \| CVForge | Gotowy wzór CV na stanowisko: specjalista ds. marketingu. Pełna treść, rady dla zawodu i edycja w kreatorze jednym kliknięciem. |
| `/pl/przyklady-cv/sprzedawca/` | CV sprzedawcy: przykład i wzór \| CVForge | Przykład CV sprzedawcy: kasa, towar i obsługa klienta opisane liczbami oraz praktyczne wskazówki dla handlu. |
| `/pl/przyklady-cv/student-bez-doswiadczenia/` | CV studenta bez doświadczenia: wzór \| CVForge | Przykład CV studenta bez doświadczenia: co umieścić na górze i jak opisać projekty, praktyki oraz wolontariat. |
| `/pl/sprawdz-cv/` | Sprawdź CV online: ATS i błędy \| CVForge | Upuść PDF lub DOCX i zobacz, co odczyta system ATS, które daty, zwroty i dane poprawić i dlaczego. Plik zostaje na Twoim urządzeniu. |
| `/pl/szablony/` | Szablony CV: 25 darmowych wzorów \| CVForge | Darmowe szablony CV: klasyczne, nowoczesne, ze zdjęciem, dwukolumnowe, kreatywne, akademickie i pod ATS. Zobacz wypełnione i otwórz w kreatorze. |
| `/pl/szablony/atlas/` | Szablon CV Atlas, darmowy A4 \| CVForge | Nazwisko przez całą stronę, pod nim dwie kolumny zawieszone na mocnych liniach. |
| `/pl/szablony/biurowy/` | Szablon CV Biurowy, darmowy A4 \| CVForge | Jedna kolumna z cieniowanymi belkami nagłówków, dzięki którym łatwo znaleźć sekcję. |
| `/pl/szablony/dyrektorski/` | Szablon CV Dyrektorski, darmowy A4 \| CVForge | Wyśrodkowany nagłówek w kroju Garamond między cienkimi liniami, tytuły wpisane w linię. |
| `/pl/szablony/gazetowy/` | Szablon CV Gazetowy, darmowy A4 \| CVForge | Winieta jak w gazecie: gruba i cienka linia wokół dużego nazwiska, kontakt w jednym wierszu. |
| `/pl/szablony/grafitowy/` | Szablon CV Grafitowy, darmowy A4 \| CVForge | Ciemny nagłówek ze zdjęciem i wąska kolumna po prawej na krótkie fakty. |
| `/pl/szablony/klasyczny/` | Szablon CV Klasyczny, darmowy A4 \| CVForge | Jedna kolumna, nagłówki z linią i daty po prawej. Układ, który zna każdy rekruter. |
| `/pl/szablony/ksiegowy/` | Szablon CV Księgowy, darmowy A4 \| CVForge | Nazwy sekcji stoją na lewym marginesie, treść w prawej kolumnie, między sekcjami cienka linia. |
| `/pl/szablony/minimalistyczny/` | Szablon CV Minimalistyczny, darmowy A4 \| CVForge | Spokojny krój szeryfowy, szerokie marginesy i ani jednej linii. Pracuje światło. |
| `/pl/szablony/monogram/` | Szablon CV Monogram, darmowy A4 \| CVForge | Inicjały jako znak obok nazwiska albo w tym samym miejscu zdjęcie. |
| `/pl/szablony/narozny/` | Szablon CV Narożny, darmowy A4 \| CVForge | Pełny blok w narożniku z nazwiskiem, obok dane kontaktowe, niżej dwie kolumny. |
| `/pl/szablony/naukowy/` | Szablon CV Naukowy, darmowy A4 \| CVForge | Długie CV naukowe: lata w lewej kolumnie, kapitaliki, miejsce na publikacje. |
| `/pl/szablony/nordycki/` | Szablon CV Nordycki, darmowy A4 \| CVForge | Jasnoszara kolumna, lekkie pismo i duże odstępy. Bez linii i ramek. |
| `/pl/szablony/nowoczesny/` | Szablon CV Nowoczesny, darmowy A4 \| CVForge | Pas koloru na całą szerokość z nazwiskiem i kontaktem, niżej umiejętności jako etykiety. |
| `/pl/szablony/odlewnia/` | Szablon CV Odlewnia, darmowy A4 \| CVForge | Ciężkie litery, pełne nagłówki i mocny kontrast. Trudno go przeoczyć w stosie. |
| `/pl/szablony/okragle-zdjecie/` | Szablon CV Okrągłe zdjęcie, darmowy A4 \| CVForge | Okrągłe zdjęcie nad wyśrodkowanym nazwiskiem, dalej jedna spokojna kolumna. |
| `/pl/szablony/os-czasu/` | Szablon CV Oś czasu, darmowy A4 \| CVForge | Przez kolejne stanowiska biegnie oś z punktem przy każdym z nich. |
| `/pl/szablony/portretowy/` | Szablon CV Portretowy, darmowy A4 \| CVForge | Duże zdjęcie 35:45 na lekko barwionym polu obok nazwiska i kontaktu. |
| `/pl/szablony/prosty-ats/` | Szablon CV Prosty ATS, darmowy A4 \| CVForge | Bez linii, kolorów i kolumn. Sam tekst w kolejności, jakiej oczekuje parser. |
| `/pl/szablony/sygnal/` | Szablon CV Sygnał, darmowy A4 \| CVForge | Bardzo duże nazwisko z barwną kreską i boczna kolumna na fakty. |
| `/pl/szablony/uczelniany/` | Szablon CV Uczelniany, darmowy A4 \| CVForge | Szeryfowe nagłówki nad czystym tekstem, dane kontaktowe naprzeciw nazwiska. |
| `/pl/szablony/w-ramce/` | Szablon CV W ramce, darmowy A4 \| CVForge | Cienka ramka wokół strony, przerwana u góry nazwiskiem. |
| `/pl/szablony/wizytowka/` | Szablon CV Wizytówka, darmowy A4 \| CVForge | Zdjęcie otwiera barwioną prawą kolumnę z kontaktem, umiejętnościami i językami. |
| `/pl/szablony/z-panelem/` | Szablon CV Boczny panel, darmowy A4 \| CVForge | Barwna kolumna mieści zdjęcie, kontakt, umiejętności i języki, a szeroka strona zostaje dla doświadczenia. |
| `/pl/szablony/ze-zdjeciem/` | Szablon CV Ze zdjęciem, darmowy A4 \| CVForge | Układ, którego spodziewa się polski pracodawca: zdjęcie w formacie dowodowym po prawej, daty w osobnej kolumnie. |
| `/pl/szablony/zwarty/` | Szablon CV Zwarty, darmowy A4 \| CVForge | Małe marginesy i zwarte wiersze: długa kariera na jednej stronie, nadal czytelna. |

### English pages

| Address | Title | Description |
| --- | --- | --- |
| `/` | Free CV maker with photo and CV check \| CVForge | Make a CV on the real sheet: click to edit, drag to reorder, add a photo, choose from 25 templates, check it against 80 rules and save a PDF or DOCX. |
| `/builder/` | CV builder: edit, drag and add a photo \| CVForge | Write on the real sheet, drag sections and points, add a photo, choose one of 25 templates and save a PDF or DOCX. No account, nothing is uploaded. |
| `/cv-checker/` | Free CV checker: ATS and content \| CVForge | Drop a PDF or DOCX and see what recruiting software reads, which dates, phrases and data to correct and why. The file stays on your device. |
| `/examples/` | CV examples by job: 24 full samples \| CVForge | 24 full CV examples, from nurse and driver to cook, mechanic and student, with advice for each job and one click to edit them. |
| `/examples/accountant/` | Accountant CV example \| CVForge | Accountant CV example with month-end close, systems, qualifications and advice on writing about finance work in numbers. |
| `/examples/car-mechanic/` | Car mechanic CV example \| CVForge | A complete car mechanic CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/cleaner/` | Cleaner CV example \| CVForge | A complete cleaner CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/construction-worker/` | Construction worker CV example \| CVForge | A complete construction worker CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/cook/` | Cook CV example \| CVForge | A complete cook CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/customer-service/` | Customer service adviser CV example \| CVForge | A complete customer service adviser CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/delivery-driver/` | Driver CV example \| CVForge | Driver CV example with licence categories, routes, safety record and advice on what transport firms check first. |
| `/examples/electrician/` | Electrician CV example \| CVForge | Electrician CV example with qualifications, installation experience and testing, plus advice for site and maintenance jobs. |
| `/examples/graphic-designer/` | Graphic designer CV example \| CVForge | A complete graphic designer CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/hairdresser/` | Hairdresser CV example \| CVForge | A complete hairdresser CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/hr-specialist/` | HR specialist CV example \| CVForge | A complete hr specialist CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/marketing-specialist/` | Marketing specialist CV example \| CVForge | A complete marketing specialist CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/nurse/` | Nurse CV example \| CVForge | Registered nurse CV example with ward experience, registration, clinical skills and advice for healthcare applications. |
| `/examples/office-administrator/` | Office administrator CV example \| CVForge | Office administrator CV example with diary, document and supplier work described concretely, with tips for ATS. |
| `/examples/production-worker/` | Production worker CV example \| CVForge | A complete production worker CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/project-manager/` | Project manager CV example \| CVForge | Project manager CV example with budgets, team sizes and delivery results, plus advice on showing outcomes, not tasks. |
| `/examples/receptionist/` | Receptionist CV example \| CVForge | A complete receptionist CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/sales-assistant/` | Sales assistant CV example \| CVForge | Sales assistant CV example with till, stock and customer service experience described in numbers, plus practical advice. |
| `/examples/security-guard/` | Security guard CV example \| CVForge | A complete security guard CV example with the full text, advice for the trade and one click to edit it in the builder. |
| `/examples/software-developer/` | Software developer CV example \| CVForge | A full software developer CV example with skills, results in numbers and advice on what recruiters and ATS look for. |
| `/examples/student-no-experience/` | Student CV example with no experience \| CVForge | A CV example for a student with no work experience: what to put first, how to write about projects and volunteering. |
| `/examples/teacher/` | Teacher CV example \| CVForge | Teacher CV example with classroom results, qualifications and safeguarding training, plus advice for school applications. |
| `/examples/waiter/` | Waiter and waitress CV example \| CVForge | Waiter CV example with covers per shift, wine service and hygiene training, plus advice for restaurant applications. |
| `/examples/warehouse-worker/` | Warehouse worker CV example \| CVForge | Warehouse worker CV example with picking rates, forklift licences and scanning systems, plus advice on applying. |
| `/guides/` | CV guides: writing, ATS, cover letter \| CVForge | Practical guides on writing a CV, preparing it for applicant tracking systems, writing a cover letter and the Polish consent clause. |
| `/guides/cover-letter/` | How to write a cover letter, with a pattern \| CVForge | A cover letter in four short paragraphs: why this job, what you bring with one proof, and a clear close. With a pattern to fill in. |
| `/guides/cv-consent-clause-poland/` | CV consent clause for Poland (GDPR) \| CVForge | What the consent line on a Polish CV is based on, when consent is relevant, and example wording with the legal sources named. |
| `/guides/cv-for-ats/` | ATS-friendly CV: what the software reads \| CVForge | How applicant tracking systems read a CV, which layouts survive text extraction, how to use keywords honestly and how to check your file. |
| `/guides/cv-in-english/` | CV in English: UK and US rules \| CVForge | How to write a CV in English when it is not your first language: section names, verbs, degrees, dates and what to leave out. |
| `/guides/cv-with-no-experience/` | CV with no experience: example \| CVForge | What to write in a CV when you have never had a job: order of sections, projects, school, volunteering, and ready sentences to adapt. |
| `/guides/cv-with-photo/` | CV with photo: rules and templates \| CVForge | When a CV needs a photo and when it hurts, how to take one at home, the right size, and templates with a designed place for it. |
| `/guides/employment-gap/` | Employment gap in a CV: how to write \| CVForge | How to handle a break in employment: when to name it, one-line wordings for parental leave, illness, study and travel, and what not to do. |
| `/guides/how-to-write-a-cv/` | How to write a CV: structure and examples \| CVForge | How to write a CV step by step: what goes where, how to write bullet points with results, length, photo and the mistakes to avoid. |
| `/guides/one-page-resume/` | One-page resume: how to fit it \| CVForge | When one page is right, what to cut first, and safe limits for type size, margins and spacing so the page still reads well. |
| `/guides/skills-for-a-cv/` | Skills for a CV: examples by job \| CVForge | Concrete skills to put in a CV for twelve jobs, how many to list, how to show a level and which ones to leave out. |
| `/templates/` | CV templates: 25 free designs \| CVForge | Free CV templates: classic, modern, with photo, two columns, creative, academic and for ATS. See each filled in and open it in the editor. |
| `/templates/atlas/` | Atlas CV template, free A4 \| CVForge | A name across the page, then two columns hung from strong rules. |
| `/templates/classic/` | Classic CV template, free A4 \| CVForge | One column with ruled headings and dates on the right. The layout every recruiter knows. |
| `/templates/compact/` | Compact CV template, free A4 \| CVForge | Small margins and tight lines: a long career on one page, still readable. |
| `/templates/executive/` | Executive CV template, free A4 \| CVForge | A centred Garamond heading between two fine rules, section titles set into the line. |
| `/templates/faculty/` | Faculty CV template, free A4 \| CVForge | Serif headings over clean body text, with contact data set opposite the name. |
| `/templates/foundry/` | Foundry CV template, free A4 \| CVForge | Heavy letters, solid heading tabs and strong contrast. Hard to overlook in a pile. |
| `/templates/frame/` | Frame CV template, free A4 \| CVForge | A thin frame around the page, broken at the top by your name. |
| `/templates/gallery/` | Round photo CV template, free A4 \| CVForge | A round photo above a centred name, then one calm column. |
| `/templates/gazette/` | Gazette CV template, free A4 \| CVForge | A newspaper masthead: thick and thin rules around a large name, contact data in one line. |
| `/templates/ledger/` | Ledger CV template, free A4 \| CVForge | Section names stand in the left margin, content in the right column, a hairline between sections. |
| `/templates/minimal/` | Minimal CV template, free A4 \| CVForge | A quiet serif, wide margins and no lines at all. White space does the work. |
| `/templates/modern/` | Modern CV template, free A4 \| CVForge | A full-width colour band with name and contacts, skills as chips below. |
| `/templates/monogram/` | Monogram CV template, free A4 \| CVForge | Your initials as a mark next to the name, or your photo in the same place. |
| `/templates/nordic/` | Nordic CV template, free A4 \| CVForge | A pale grey column, light type and generous gaps. No lines, no boxes. |
| `/templates/office/` | Office CV template, free A4 \| CVForge | One column with shaded heading bars that make the sections easy to find. |
| `/templates/passport/` | Passport photo CV template, free A4 \| CVForge | The layout employers in Poland expect: an ID-size photo top right, dates in their own column. |
| `/templates/plain/` | Plain ATS CV template, free A4 \| CVForge | No lines, no colour, no columns. Only text in the order a parser expects. |
| `/templates/portrait/` | Portrait CV template, free A4 \| CVForge | A large 35:45 photo on a tinted panel beside the name and contact data. |
| `/templates/profile/` | Profile CV template, free A4 \| CVForge | Your photo tops a tinted right column with contacts, skills and languages. |
| `/templates/quarter/` | Corner CV template, free A4 \| CVForge | A solid corner block with your name, contact data beside it, two columns underneath. |
| `/templates/scholar/` | Scholar CV template, free A4 \| CVForge | The long academic CV: years in the left column, small capitals, room for publications. |
| `/templates/sidebar/` | Sidebar CV template, free A4 \| CVForge | A solid column holds photo, contact, skills and languages; the work history gets the wide side. |
| `/templates/signal/` | Signal CV template, free A4 \| CVForge | An oversized name with a colour stroke under it and a side column for the facts. |
| `/templates/slate/` | Slate CV template, free A4 \| CVForge | A dark heading with a photo, and a narrow column on the right for the short facts. |
| `/templates/timeline/` | Timeline CV template, free A4 \| CVForge | A rail runs through your jobs, with a marker for every position. |
