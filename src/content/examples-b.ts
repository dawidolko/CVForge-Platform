/* Example CVs, part two. Every person and company here is made up. */
import type { Example } from './person';

export const EXAMPLES_B: Example[] = [
  {
    id: 'electrician', template: 'compact',
    en: {
      slug: 'electrician', job: 'Electrician', title: 'Electrician CV example',
      description: 'Electrician CV example with qualifications, installation experience and testing, plus advice for site and maintenance jobs.',
      intro: 'For trades, certificates open the door and the kind of work you have done decides the rest.',
      advice: [
        'List every current card and certificate with its year.',
        'Separate domestic, commercial and industrial experience.',
        'Name the test instruments and documents you complete yourself.',
        'Add a driving licence if the job moves between sites.',
      ],
      person: {
        name: 'Sean Gallagher', title: 'Qualified electrician', city: 'Liverpool', phone: '+44 7700 900713',
        summary: 'Qualified electrician with eight years on commercial fit-outs and planned maintenance. I test and certify my own work and leave a board labelled so the next person can read it.',
        jobs: [
          ['Maintenance electrician', 'Mersey Quay Facilities', '06.2022', '', ['Maintain electrical systems across 12 commercial buildings', 'Cut repeat call-outs by 30% by logging faults and replacing failing contactors early', 'Completed periodic inspection reports for 60 distribution boards']],
          ['Installation electrician', 'Redstart Electrical', '09.2018', '05.2022', ['Installed lighting and power on fit-outs of up to 2,000 square metres', 'Supervised 2 apprentices']],
        ],
        schools: [['Level 3 Diploma in Electrical Installation', 'City of Liverpool College', '2015', '2018']],
        skills: ['Fault finding', 'Inspection and testing', 'Three-phase systems', 'Containment', 'Emergency lighting', 'Reading drawings'],
        languages: [['English', 'native']],
        extra: ['Certificates', ['18th Edition Wiring Regulations', 'ECS Gold Card', 'Full clean driving licence']],
      },
    },
    pl: {
      slug: 'elektryk', job: 'Elektryk', title: 'CV elektryka: przykład',
      description: 'Przykład CV elektryka: uprawnienia SEP, montaż i pomiary oraz wskazówki do pracy na budowie i w utrzymaniu ruchu.',
      intro: 'W zawodach technicznych uprawnienia otwierają drzwi, a o reszcie decyduje to, jakie prace wykonywałeś.',
      advice: [
        'Wypisz każde aktualne uprawnienie z grupą i terminem ważności.',
        'Rozdziel doświadczenie w instalacjach domowych, biurowych i przemysłowych.',
        'Wymień mierniki i protokoły, które obsługujesz samodzielnie.',
        'Dodaj prawo jazdy, jeśli praca wymaga dojazdu na obiekty.',
      ],
      person: {
        name: 'Sebastian Gajda', title: 'Elektryk', city: 'Gdańsk', phone: '+48 600 000 107',
        summary: 'Elektryk z ośmioletnim doświadczeniem w instalacjach biurowych i przeglądach okresowych. Sam wykonuję pomiary i protokoły, a rozdzielnicę zostawiam opisaną tak, że następna osoba ją przeczyta.',
        jobs: [
          ['Elektryk utrzymania obiektów', 'Nabrzeże Serwis', '06.2022', '', ['Utrzymuję instalacje w 12 budynkach biurowych', 'Zmniejszyłem liczbę powtórnych zgłoszeń o 30%, prowadząc rejestr usterek i wymieniając styczniki zawczasu', 'Wykonałem pomiary i protokoły dla 60 rozdzielnic']],
          ['Elektromonter', 'Pleszka Instalacje', '09.2018', '05.2022', ['Montowałem oświetlenie i zasilanie w lokalach do 2000 m²', 'Nadzorowałem pracę 2 praktykantów']],
        ],
        schools: [['Technik elektryk', 'Technikum Łączności w Gdańsku', '2014', '2018']],
        skills: ['Lokalizacja usterek', 'Pomiary elektryczne', 'Instalacje trójfazowe', 'Trasy kablowe', 'Oświetlenie awaryjne', 'Czytanie schematów'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'A2']],
        extra: ['Uprawnienia', ['SEP G1 do 1 kV, eksploatacja i dozór', 'Praca na wysokości', 'Prawo jazdy kat. B']],
      },
    },
  },
  {
    id: 'warehouse-worker', template: 'sidebar',
    en: {
      slug: 'warehouse-worker', job: 'Warehouse worker', title: 'Warehouse worker CV example',
      description: 'Warehouse worker CV example with picking rates, forklift licences and scanning systems, plus advice on applying.',
      intro: 'Warehouses hire for accuracy, pace and safety. A CV that shows all three in numbers moves to the top.',
      advice: [
        'Give your pick rate or accuracy if you know it.',
        'Name the trucks you are certified on and when the certificate was issued.',
        'Say which shifts you can work, including nights.',
        'Mention the scanner or warehouse system you used.',
      ],
      person: {
        name: 'Lucas Ferreira', title: 'Warehouse operative and forklift driver', city: 'Doncaster', phone: '+44 7700 900829',
        summary: 'Warehouse operative with five years in picking, packing and goods-in. Counterbalance and reach truck certified, happy on rotating shifts and fussy about a clear aisle.',
        jobs: [
          ['Forklift driver, goods-in', 'Swiftmere Fulfilment', '03.2023', '', ['Unloaded and booked in 25 to 30 pallets an hour', 'Flagged mislabelled stock at intake, cutting picking errors in my aisle by a third', 'Completed daily truck checks with no reportable incidents']],
          ['Picker and packer', 'Brackenfield Parcels', '01.2021', '02.2023', ['Picked 140 lines an hour at 99.6% accuracy', 'Showed 12 new starters the handheld scanner']],
        ],
        schools: [['Secondary school diploma', 'Escola Secundária de Aveiro', '2017', '2020']],
        skills: ['Counterbalance forklift', 'Reach truck', 'RF scanning', 'Picking and packing', 'Stock counts', 'Manual handling'],
        languages: [['English', 'B2'], ['Portuguese', 'native']],
      },
    },
    pl: {
      slug: 'magazynier', job: 'Magazynier', title: 'CV magazyniera: przykład i wzór',
      description: 'Przykład CV magazyniera: tempo kompletacji, uprawnienia na wózki i skanery oraz wskazówki, jak aplikować.',
      intro: 'Magazyn zatrudnia za dokładność, tempo i bezpieczeństwo. CV, które pokazuje je w liczbach, trafia na górę stosu.',
      advice: [
        'Jeśli znasz swoją normę lub dokładność kompletacji, podaj ją.',
        'Wymień wózki, na które masz uprawnienia UDT, i ich ważność.',
        'Napisz, na jakie zmiany możesz przychodzić, także nocne.',
        'Wspomnij o skanerze i systemie magazynowym, których używałeś.',
      ],
      person: {
        name: 'Łukasz Fijałkowski', title: 'Magazynier, operator wózka widłowego', city: 'Wrocław', phone: '+48 600 000 108',
        summary: 'Magazynier z pięcioletnim doświadczeniem w kompletacji, pakowaniu i przyjęciach. Uprawnienia UDT na wózki czołowe i wysokiego składowania, praca w systemie zmianowym i pedantyczne podejście do drożnych alejek.',
        jobs: [
          ['Operator wózka, strefa przyjęć', 'Bystre Jezioro Logistyka', '03.2023', '', ['Rozładowywałem i przyjmowałem od 25 do 30 palet na godzinę', 'Wyłapywałem błędne etykiety na przyjęciu, zmniejszając pomyłki kompletacji w mojej alejce o jedną trzecią', 'Wykonywałem codzienne przeglądy wózka, bez zdarzeń wypadkowych']],
          ['Pakowacz i kompletator', 'Paczki Orlicowe', '01.2021', '02.2023', ['Kompletowałem 140 pozycji na godzinę z dokładnością 99,6%', 'Wdrożyłem 12 nowych osób w obsługę skanera']],
        ],
        schools: [['Technik logistyk', 'Zespół Szkół Logistycznych we Wrocławiu', '2016', '2020']],
        skills: ['Wózek czołowy (UDT)', 'Wózek wysokiego składowania', 'Skaner RF', 'Kompletacja i pakowanie', 'Inwentaryzacja', 'System WMS'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'A2']],
      },
    },
  },
  {
    id: 'teacher', template: 'gazette',
    en: {
      slug: 'teacher', job: 'Teacher', title: 'Teacher CV example',
      description: 'Teacher CV example with classroom results, qualifications and safeguarding training, plus advice for school applications.',
      intro: 'Schools want to know which ages and subjects you teach, what changed for your pupils and that your safeguarding training is current.',
      advice: [
        'Open with subject, key stages and qualification status.',
        'Describe progress with honest figures and the period they cover.',
        'Show what you give beyond lessons: a club, a trip, a role.',
        'Keep pupil data anonymous and aggregated.',
      ],
      person: {
        name: 'Hannah Whitcombe', title: 'Secondary mathematics teacher', city: 'Norwich', phone: '+44 7700 900934',
        summary: 'Mathematics teacher for ages 11 to 18 with seven years in comprehensive schools. I teach for understanding first and exam technique second, and I enjoy the groups that arrived convinced they cannot do maths.',
        jobs: [
          ['Teacher of mathematics', 'Wensum Park Academy', '09.2021', '', ['Raised the share of my GCSE set reaching grade 5 or above from 52% to 68% over two years', 'Designed a shared bank of 120 low-stakes quizzes used by 8 colleagues', 'Run a weekly problem-solving club for 25 pupils']],
          ['Teacher of mathematics', 'Marsh Lane High School', '09.2019', '08.2021', ['Taught 5 year groups and moved lessons online within a week in 2020']],
        ],
        schools: [['PGCE Secondary Mathematics', 'University of East Anglia', '2018', '2019'], ['BSc Mathematics', 'University of Exeter', '2015', '2018']],
        skills: ['Lesson planning', 'Adaptive teaching', 'Assessment', 'Safeguarding', 'GeoGebra', 'Parent communication'],
        languages: [['English', 'native'], ['Spanish', 'B1']],
        extra: ['Training', ['Qualified Teacher Status', 'Safeguarding refresher, 2026']],
      },
    },
    pl: {
      slug: 'nauczyciel', job: 'Nauczyciel', title: 'CV nauczyciela: przykład i wzór',
      description: 'Przykład CV nauczyciela: wyniki uczniów, kwalifikacje i szkolenia oraz wskazówki do rekrutacji w szkole.',
      intro: 'Dyrektor chce wiedzieć, kogo i czego uczysz, co dzięki tobie zmieniło się u uczniów i czy masz aktualne kwalifikacje.',
      advice: [
        'Zacznij od przedmiotu, etapu edukacyjnego i kwalifikacji pedagogicznych.',
        'Postępy opisuj uczciwymi liczbami wraz z okresem, którego dotyczą.',
        'Pokaż, co robisz poza lekcjami: koło, wycieczki, funkcję w szkole.',
        'Danych uczniów nie podawaj, pisz tylko zbiorczo.',
      ],
      person: {
        name: 'Hanna Wiśniewska', title: 'Nauczycielka matematyki', city: 'Toruń', phone: '+48 600 000 109',
        summary: 'Nauczycielka matematyki w szkole podstawowej i liceum z siedmioletnim stażem. Najpierw uczę rozumienia, potem techniki egzaminacyjnej, i lubię klasy, które przyszły przekonane, że matematyka nie jest dla nich.',
        jobs: [
          ['Nauczycielka matematyki', 'Liceum nad Drwęcą', '09.2021', '', ['Podniosłam średni wynik matury podstawowej w mojej klasie z 58% do 71% w ciągu dwóch lat', 'Stworzyłam bank 120 krótkich kartkówek, z którego korzysta 8 nauczycieli', 'Prowadzę cotygodniowe koło zadaniowe dla 25 uczniów']],
          ['Nauczycielka matematyki', 'Szkoła Podstawowa przy Łąkowej', '09.2019', '08.2021', ['Uczyłam 5 roczników i w 2020 roku w tydzień przeniosłam lekcje do sieci']],
        ],
        schools: [['Matematyka, specjalność nauczycielska, studia magisterskie', 'Uniwersytet Mikołaja Kopernika', '2014', '2019']],
        skills: ['Planowanie lekcji', 'Indywidualizacja', 'Ocenianie kształtujące', 'Dziennik elektroniczny', 'GeoGebra', 'Współpraca z rodzicami'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B2']],
        extra: ['Kwalifikacje', ['Przygotowanie pedagogiczne', 'Stopień nauczyciela mianowanego, 2024']],
      },
    },
  },
  {
    id: 'office-worker', template: 'classic',
    en: {
      slug: 'office-administrator', job: 'Office administrator', title: 'Office administrator CV example',
      description: 'Office administrator CV example with diary, document and supplier work described concretely, with tips for ATS.',
      intro: 'Office work is easy to describe vaguely and hard to describe well. Volume, tools and what you made smoother are what count.',
      advice: [
        'Replace "responsible for administration" with the tasks and how many of each.',
        'Name the software the advert names, if you know it.',
        'Show one process you improved and what it saved.',
        'Mention typing speed only if it is genuinely fast and relevant.',
      ],
      person: {
        name: 'Olivia Trent', title: 'Office administrator', city: 'Reading', phone: '+44 7700 900115',
        summary: 'Office administrator with five years keeping small teams organised: diaries, invoices, suppliers and the front desk. I like a filing system anyone can use on my day off.',
        jobs: [
          ['Office administrator', 'Kennet Survey Partners', '04.2022', '', ['Coordinate diaries and travel for 11 surveyors', 'Moved 3 years of paper files to a searchable shared drive', 'Renegotiated the stationery and courier contracts, saving £2,400 a year']],
          ['Receptionist', 'Orchard Gate Clinic', '02.2020', '03.2022', ['Answered around 70 calls a day and booked appointments', 'Kept visitor records in line with data protection rules']],
        ],
        schools: [['Level 3 Diploma in Business Administration', 'Activate Learning', '2018', '2019']],
        skills: ['Diary management', 'Microsoft 365', 'Invoicing', 'Minute taking', 'Supplier liaison', 'Data protection'],
        languages: [['English', 'native']],
      },
    },
    pl: {
      slug: 'pracownik-biurowy', job: 'Pracownik biurowy', title: 'CV pracownika biurowego: przykład',
      description: 'Przykład CV pracownika biurowego: kalendarze, dokumenty i dostawcy opisane konkretnie oraz wskazówki pod ATS.',
      intro: 'Pracę biurową łatwo opisać ogólnikami, trudniej dobrze. Liczy się skala, narzędzia i to, co dzięki tobie działa sprawniej.',
      advice: [
        'Zamiast „odpowiedzialność za administrację” wypisz zadania i ich liczbę.',
        'Wymień programy z ogłoszenia, jeśli je znasz.',
        'Pokaż jeden usprawniony proces i to, co dał.',
        'O szybkim pisaniu wspominaj tylko wtedy, gdy to prawda i ma znaczenie.',
      ],
      person: {
        name: 'Oliwia Tomczak', title: 'Specjalistka ds. administracji biurowej', city: 'Warszawa', phone: '+48 600 000 110',
        summary: 'Od pięciu lat porządkuję pracę małych zespołów: kalendarze, faktury, dostawców i recepcję. Lubię obieg dokumentów, z którego każdy skorzysta, gdy mam wolne.',
        jobs: [
          ['Specjalistka ds. administracji', 'Pracownia Geodezyjna Kępa', '04.2022', '', ['Koordynuję kalendarze i delegacje 11 geodetów', 'Przeniosłam 3 lata papierowych teczek na przeszukiwalny dysk zespołu', 'Wynegocjowałam nowe umowy z dostawcami, oszczędzając 9 000 zł rocznie']],
          ['Recepcjonistka', 'Przychodnia Sadowa', '02.2020', '03.2022', ['Odbierałam około 70 telefonów dziennie i umawiałam wizyty', 'Prowadziłam rejestr gości zgodnie z zasadami ochrony danych']],
        ],
        schools: [['Technik administracji', 'Szkoła Policealna w Warszawie', '2018', '2020']],
        skills: ['Zarządzanie kalendarzem', 'Microsoft 365', 'Fakturowanie', 'Protokołowanie', 'Kontakt z dostawcami', 'RODO'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B2']],
      },
    },
  },
  {
    id: 'waiter', template: 'monogram',
    en: {
      slug: 'waiter', job: 'Waiter', title: 'Waiter and waitress CV example',
      description: 'Waiter CV example with covers per shift, wine service and hygiene training, plus advice for restaurant applications.',
      intro: 'Restaurants hire people who can carry a full section without losing their manners. Show how busy and what kind of service.',
      advice: [
        'Give covers per shift and the style of service.',
        'List allergen and hygiene training; managers need to know.',
        'Include languages, they matter on the floor.',
        'A short, warm profile beats a list of adjectives.',
      ],
      person: {
        name: 'Mateo Ruiz', title: 'Waiter', city: 'Edinburgh', phone: '+44 7700 900226',
        summary: 'Waiter with six years in busy bistros and one fine-dining season. I remember regulars, keep a section moving and know when a table wants to be left alone.',
        jobs: [
          ['Senior waiter', 'The Copper Kettledrum', '05.2022', '', ['Run a section of 9 tables, about 90 covers on a Friday', 'Raised average dessert orders in my section from 2 in 10 to 4 in 10 tables', 'Train new staff on allergens and the till']],
          ['Waiter', 'Casa Alborada', '03.2020', '04.2022', ['Served set menus to groups of up to 40']],
        ],
        schools: [['Level 2 Food and Beverage Service', 'Edinburgh College', '2019', '2020']],
        skills: ['Table service', 'Wine service', 'Allergen awareness', 'Handheld ordering', 'Cash and card', 'Barista basics'],
        languages: [['English', 'fluent'], ['Spanish', 'native'], ['French', 'A2']],
      },
    },
    pl: {
      slug: 'kelner', job: 'Kelner', title: 'CV kelnera i kelnerki: przykład',
      description: 'Przykład CV kelnera: liczba gości na zmianie, serwis wina i alergeny oraz wskazówki przy rekrutacji do restauracji.',
      intro: 'Restauracje zatrudniają ludzi, którzy udźwigną pełny rewir i nie stracą kultury. Pokaż, jak duży był ruch i jaki rodzaj serwisu.',
      advice: [
        'Podaj liczbę gości na zmianie i styl obsługi.',
        'Wpisz szkolenia z alergenów i higieny oraz książeczkę sanepidowską.',
        'Dodaj języki, na sali są ważne.',
        'Krótkie, serdeczne podsumowanie działa lepiej niż lista przymiotników.',
      ],
      person: {
        name: 'Mateusz Rutkowski', title: 'Kelner', city: 'Sopot', phone: '+48 600 000 111',
        summary: 'Kelner z sześcioletnim doświadczeniem w ruchliwych bistro i jednym sezonem w fine diningu. Pamiętam stałych gości, sprawnie prowadzę rewir i wiem, kiedy stolik chce spokoju.',
        jobs: [
          ['Starszy kelner', 'Miedziany Kocioł', '05.2022', '', ['Prowadzę rewir 9 stolików, w piątek około 90 gości', 'Podniosłem liczbę zamówień deserów w moim rewirze z 2 na 4 stoliki na 10', 'Szkolę nowe osoby z alergenów i obsługi kasy']],
          ['Kelner', 'Dom przy Przystani', '03.2020', '04.2022', ['Obsługiwałem menu degustacyjne dla grup do 40 osób']],
        ],
        schools: [['Technik usług kelnerskich', 'Zespół Szkół Gastronomicznych w Gdyni', '2016', '2020']],
        skills: ['Serwis stolikowy', 'Serwis wina', 'Alergeny', 'Bloczek elektroniczny', 'Kasa i terminal', 'Podstawy baristy'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B2'], ['Niemiecki', 'A2']],
        extra: ['Badania', ['Orzeczenie do celów sanitarno-epidemiologicznych']],
      },
    },
  },
  {
    id: 'project-manager', template: 'classic',
    en: {
      slug: 'project-manager', job: 'Project manager', title: 'Project manager CV example',
      description: 'Project manager CV example with budgets, team sizes and delivery results, plus advice on showing outcomes, not tasks.',
      intro: 'A project manager is hired on outcomes: what was delivered, at what size, and what happened when it went wrong.',
      advice: [
        'Give budget, team size and duration for your main projects.',
        'Show one recovery: a slipping plan you turned around, and how.',
        'List methods and certificates briefly, after the results.',
        'Two pages are fine here if both earn their place.',
      ],
      person: {
        name: 'Aisha Rahman', title: 'Project manager', city: 'London', phone: '+44 7700 900348',
        summary: 'Project manager with nine years delivering software and office relocation projects for mid-sized organisations. I write plans people read, raise risks early and close projects properly.',
        jobs: [
          ['Senior project manager', 'Lanternway Consulting', '01.2022', '', ['Delivered a £1.4m finance system replacement with a team of 12, two weeks ahead of plan', 'Recovered a delayed data migration by cutting scope into 3 releases agreed with the sponsor', 'Introduced a one-page weekly status that replaced 4 recurring meetings']],
          ['Project manager', 'Pennyfield Group', '03.2017', '12.2021', ['Moved 220 staff to a new office over one weekend with no lost working day', 'Managed 6 suppliers and a £600k budget']],
        ],
        schools: [['BA Business and Management', 'University of Nottingham', '2013', '2016']],
        skills: ['Planning and scheduling', 'Budget control', 'Risk management', 'Stakeholder management', 'Scrum', 'Jira', 'Vendor management'],
        languages: [['English', 'native'], ['Urdu', 'fluent']],
        extra: ['Certificates', ['PRINCE2 Practitioner', 'Professional Scrum Master I']],
      },
    },
    pl: {
      slug: 'kierownik-projektu', job: 'Kierownik projektu', title: 'CV kierownika projektu: przykład',
      description: 'Przykład CV kierownika projektu (project managera): budżety, zespoły i efekty oraz wskazówki, jak pokazać wyniki.',
      intro: 'Kierownika projektu zatrudnia się za wyniki: co zostało dostarczone, w jakiej skali i co się działo, gdy coś szło źle.',
      advice: [
        'Przy głównych projektach podaj budżet, wielkość zespołu i czas trwania.',
        'Pokaż jedno ratowanie projektu: opóźniony plan, który wyprowadziłaś, i jak.',
        'Metodyki i certyfikaty wymień krótko, po wynikach.',
        'Dwie strony są tu w porządku, jeśli obie na to zasługują.',
      ],
      person: {
        name: 'Alicja Rogalska', title: 'Kierowniczka projektów', city: 'Warszawa', phone: '+48 600 000 112',
        summary: 'Od dziewięciu lat prowadzę wdrożenia systemów i przeprowadzki biur w średnich organizacjach. Piszę plany, które ludzie czytają, wcześnie zgłaszam ryzyka i porządnie zamykam projekty.',
        jobs: [
          ['Starsza kierowniczka projektów', 'Doradztwo Latarnia', '01.2022', '', ['Wdrożyłam nowy system finansowy za 5,5 mln zł z zespołem 12 osób, dwa tygodnie przed terminem', 'Uratowałam opóźnioną migrację danych, dzieląc zakres na 3 wydania uzgodnione ze sponsorem', 'Wprowadziłam jednostronicowy raport tygodniowy, który zastąpił 4 cykliczne spotkania']],
          ['Kierowniczka projektów', 'Grupa Groszowe Pole', '03.2017', '12.2021', ['Przeprowadziłam przenosiny 220 osób do nowego biura w jeden weekend bez utraty dnia pracy', 'Zarządzałam 6 dostawcami i budżetem 2,4 mln zł']],
        ],
        schools: [['Zarządzanie, studia magisterskie', 'Szkoła Główna Handlowa', '2012', '2017']],
        skills: ['Harmonogramowanie', 'Kontrola budżetu', 'Zarządzanie ryzykiem', 'Współpraca z interesariuszami', 'Scrum', 'Jira', 'Zarządzanie dostawcami'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'C1']],
        extra: ['Certyfikaty', ['PRINCE2 Practitioner', 'Professional Scrum Master I']],
      },
    },
  },
];
