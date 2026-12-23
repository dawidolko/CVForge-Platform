/* Example CVs, part one. Every person and company here is made up. */
import type { Example } from './person';

export const EXAMPLES_A: Example[] = [
  {
    id: 'software-developer', template: 'classic',
    en: {
      slug: 'software-developer', job: 'Software developer', title: 'Software developer CV example',
      description: 'A full software developer CV example with skills, results in numbers and advice on what recruiters and ATS look for.',
      intro: 'A developer CV is read twice: by a filter that looks for technology names, then by an engineer who looks for what you actually changed.',
      advice: [
        'Name the technologies the way the advert writes them: "TypeScript", not "TS".',
        'For each job give one or two outcomes: faster builds, fewer incidents, a feature and its use.',
        'Link a repository only if you would be happy to walk through it in an interview.',
        'Drop skill bars. A parser cannot read them and "React 4/5" tells a person nothing.',
      ],
      person: {
        name: 'Maya Lindqvist', title: 'Software developer', city: 'Manchester', phone: '+44 7700 900142', web: 'mayalindqvist.example.com',
        summary: 'Software developer with five years of building web applications in TypeScript, React and Node.js. I like the unglamorous parts that keep a product healthy: tests, build times and clear error messages. Looking for a product team that ships weekly.',
        jobs: [
          ['Software developer', 'Harbour Ledger Ltd', '03.2022', '', ['Rebuilt the invoicing screens in React, cutting average task time from 4 minutes to 90 seconds', 'Reduced the CI pipeline from 18 to 7 minutes by splitting and caching test jobs', 'Introduced contract tests between 3 services, which ended a recurring release-day breakage']],
          ['Junior developer', 'Cobalt Fern Studio', '08.2020', '02.2022', ['Delivered 14 client websites with accessible, server-rendered pages', 'Automated image processing, saving the design team about 6 hours a week']],
        ],
        schools: [['BSc Computer Science', 'University of Salford', '2017', '2020']],
        skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs', 'Docker', 'Playwright', 'Git', 'WCAG 2.2'],
        languages: [['English', 'native'], ['Swedish', 'B2']],
      },
    },
    pl: {
      slug: 'programista', job: 'Programista', title: 'CV programisty: przykład',
      description: 'Pełny przykład CV programisty: technologie, wyniki w liczbach i wskazówki, czego szukają rekruterzy oraz systemy ATS.',
      intro: 'CV programisty czytane jest dwa razy: najpierw przez filtr szukający nazw technologii, potem przez inżyniera, który szuka tego, co naprawdę zmieniłeś.',
      advice: [
        'Pisz nazwy technologii tak jak ogłoszenie: „TypeScript”, a nie „TS”.',
        'Przy każdej pracy podaj jeden lub dwa efekty: szybszy build, mniej awarii, funkcję i jej użycie.',
        'Link do repozytorium dodaj tylko wtedy, gdy chętnie omówisz je na rozmowie.',
        'Zrezygnuj z pasków umiejętności. Parser ich nie odczyta, a „React 4/5” nic nie mówi człowiekowi.',
      ],
      person: {
        name: 'Michał Zawadzki', title: 'Programista', city: 'Rzeszów', phone: '+48 600 000 101', web: 'mzawadzki.example.com',
        summary: 'Programista z pięcioletnim doświadczeniem w budowie aplikacji webowych w TypeScript, React i Node.js. Lubię mało efektowne rzeczy, które trzymają produkt w zdrowiu: testy, krótkie buildy i czytelne komunikaty błędów. Szukam zespołu produktowego, który wydaje co tydzień.',
        jobs: [
          ['Programista', 'Portowa Księga sp. z o.o.', '03.2022', '', ['Przebudowałem ekrany fakturowania w React, skracając średni czas zadania z 4 minut do 90 sekund', 'Skróciłem pipeline CI z 18 do 7 minut dzięki podziałowi i cache testów', 'Wprowadziłem testy kontraktowe między 3 usługami, co zakończyło powtarzające się awarie przy wydaniach']],
          ['Młodszy programista', 'Studio Kobaltowa Paproć', '08.2020', '02.2022', ['Dostarczyłem 14 stron dla klientów, dostępnych i renderowanych po stronie serwera', 'Zautomatyzowałem obróbkę zdjęć, oszczędzając zespołowi około 6 godzin tygodniowo']],
        ],
        schools: [['Informatyka, studia inżynierskie', 'Politechnika Rzeszowska', '2017', '2021']],
        skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST API', 'Docker', 'Playwright', 'Git', 'WCAG 2.2'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'C1']],
      },
    },
  },
  {
    id: 'student', template: 'timeline',
    en: {
      slug: 'student-no-experience', job: 'Student with no experience', title: 'Student CV example with no experience',
      description: 'A CV example for a student with no work experience: what to put first, how to write about projects and volunteering.',
      intro: 'No job history does not mean an empty page. Coursework, a society, a summer of helping out: each one shows you turn up and finish things.',
      advice: [
        'Put education near the top and name two or three modules that match the job.',
        'Treat a project or volunteering like a job: what you did, how many, with what result.',
        'Say when you can work. For a part-time role it is often the first thing checked.',
        'Keep it to one page. There is no prize for a second one.',
      ],
      person: {
        name: 'Tom Okafor', title: 'Business student seeking a part-time role', city: 'Leeds', phone: '+44 7700 900218',
        summary: 'Second-year business student looking for 20 hours a week in retail or office support. Treasurer of the climbing society, used to handling money and keeping records straight. Available Thursdays, Fridays and weekends.',
        jobs: [
          ['Treasurer (volunteer)', 'University Climbing Society', '09.2025', '', ['Managed a yearly budget of £6,200 for 140 members', 'Introduced online sign-ups, which cut unpaid trip fees to zero in one term']],
          ['Event helper (volunteer)', 'Kirkstall Food Festival', '06.2025', '07.2025', ['Welcomed around 300 visitors a day and solved queue problems at two entrances']],
        ],
        schools: [['BA Business Management', 'Leeds Beckett University', '2024', '2027', 'Modules: retail operations, bookkeeping, spreadsheet modelling'], ['A levels', 'Roundhay Sixth Form', '2022', '2024']],
        skills: ['Customer service', 'Cash handling', 'Excel', 'Teamwork', 'Punctuality'],
        languages: [['English', 'native'], ['French', 'A2']],
      },
    },
    pl: {
      slug: 'student-bez-doswiadczenia', job: 'Student bez doświadczenia', title: 'CV studenta bez doświadczenia: wzór',
      description: 'Przykład CV studenta bez doświadczenia: co umieścić na górze i jak opisać projekty, praktyki oraz wolontariat.',
      intro: 'Brak etatów nie oznacza pustej strony. Zajęcia, koło naukowe, wakacyjna pomoc: każde z nich pokazuje, że przychodzisz i kończysz to, co zaczynasz.',
      advice: [
        'Wykształcenie daj wysoko i wymień dwa lub trzy przedmioty pasujące do pracy.',
        'Projekt i wolontariat opisuj jak pracę: co robiłeś, ile tego było i z jakim skutkiem.',
        'Napisz, kiedy możesz pracować. Przy pracy dorywczej to często pierwsza sprawdzana rzecz.',
        'Zmieść się na jednej stronie. Za drugą nikt nie przyznaje punktów.',
      ],
      person: {
        name: 'Kacper Wrona', title: 'Student zarządzania szukający pracy na część etatu', city: 'Kraków', phone: '+48 600 000 102',
        summary: 'Student drugiego roku zarządzania, szukam pracy w handlu lub biurze w wymiarze 20 godzin tygodniowo. Jako skarbnik koła wspinaczkowego pilnuję pieniędzy i porządku w dokumentach. Dyspozycyjny w czwartki, piątki i weekendy.',
        jobs: [
          ['Skarbnik (wolontariat)', 'Koło Wspinaczkowe UEK', '10.2025', '', ['Prowadziłem roczny budżet 24 000 zł dla 140 członków', 'Wprowadziłem zapisy online, dzięki czemu w jednym semestrze zniknęły zaległe opłaty za wyjazdy']],
          ['Pomoc przy wydarzeniu (wolontariat)', 'Festiwal Smaków na Zabłociu', '06.2025', '07.2025', ['Obsługiwałem około 300 gości dziennie i rozładowywałem kolejki przy dwóch wejściach']],
        ],
        schools: [['Zarządzanie, studia licencjackie', 'Uniwersytet Ekonomiczny w Krakowie', '2025', '2028', 'Przedmioty: organizacja handlu, rachunkowość, arkusze kalkulacyjne'], ['Liceum ogólnokształcące', 'III LO w Tarnowie', '2021', '2025']],
        skills: ['Obsługa klienta', 'Obsługa kasy', 'Excel', 'Praca zespołowa', 'Punktualność'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B2']],
      },
    },
  },
  {
    id: 'sales-assistant', template: 'modern',
    en: {
      slug: 'sales-assistant', job: 'Sales assistant', title: 'Sales assistant CV example',
      description: 'Sales assistant CV example with till, stock and customer service experience described in numbers, plus practical advice.',
      intro: 'Shop managers skim. They want to see that you can serve a queue, keep a till right and stay friendly on a Saturday afternoon.',
      advice: [
        'Give the scale: customers a day, size of the shop, value of the till.',
        'Mention targets only with the real figure behind them.',
        'List the till and stock systems by name if you have used them.',
        'State your availability for weekends and holidays in the profile.',
      ],
      person: {
        name: 'Priya Raman', title: 'Sales assistant', city: 'Bristol', phone: '+44 7700 900331',
        summary: 'Sales assistant with four years on busy shop floors in clothing and homeware. Comfortable opening and closing, training new starters and handling a difficult return without raising a voice. Available weekends.',
        jobs: [
          ['Senior sales assistant', 'Juniper & Slate Home', '05.2023', '', ['Served 80 to 120 customers per shift and closed the till with no discrepancy for 11 months', 'Trained 9 seasonal colleagues on returns and the card terminal', 'Reorganised the fitting of the candle wall, raising its weekly sales by 18%']],
          ['Sales assistant', 'Brightloom Clothing', '09.2021', '04.2023', ['Handled deliveries of up to 40 boxes and put stock out before opening', 'Signed up 210 customers to the loyalty scheme in one year']],
        ],
        schools: [['Level 2 Certificate in Retail Skills', 'City of Bristol College', '2020', '2021']],
        skills: ['Customer service', 'Till and card payments', 'Stock replenishment', 'Visual merchandising', 'Returns', 'Training new staff'],
        languages: [['English', 'native'], ['Tamil', 'conversational']],
      },
    },
    pl: {
      slug: 'sprzedawca', job: 'Sprzedawca', title: 'CV sprzedawcy: przykład i wzór',
      description: 'Przykład CV sprzedawcy: kasa, towar i obsługa klienta opisane liczbami oraz praktyczne wskazówki dla handlu.',
      intro: 'Kierownik sklepu przegląda CV szybko. Chce zobaczyć, że obsłużysz kolejkę, dopilnujesz kasy i zachowasz uprzejmość w sobotnie popołudnie.',
      advice: [
        'Pokaż skalę: klienci dziennie, wielkość sklepu, obrót na kasie.',
        'O planach sprzedażowych pisz tylko z prawdziwą liczbą.',
        'Wymień z nazwy systemy kasowe i magazynowe, z których korzystałaś.',
        'W podsumowaniu napisz o dyspozycyjności w weekendy i święta.',
      ],
      person: {
        name: 'Natalia Sikora', title: 'Sprzedawczyni', city: 'Lublin', phone: '+48 600 000 103',
        summary: 'Sprzedawczyni z czteroletnim doświadczeniem w ruchliwych sklepach z odzieżą i wyposażeniem domu. Samodzielnie otwieram i zamykam sklep, szkolę nowe osoby i spokojnie prowadzę trudne zwroty. Pracuję w weekendy.',
        jobs: [
          ['Starsza sprzedawczyni', 'Jałowiec i Łupek Dom', '05.2023', '', ['Obsługiwałam od 80 do 120 klientów na zmianie i przez 11 miesięcy zamykałam kasę bez różnic', 'Przeszkoliłam 9 pracowników sezonowych ze zwrotów i terminala', 'Przearanżowałam ścianę ze świecami, zwiększając jej tygodniową sprzedaż o 18%']],
          ['Sprzedawczyni', 'Jasna Nić', '09.2021', '04.2023', ['Przyjmowałam dostawy do 40 kartonów i wykładałam towar przed otwarciem', 'Zapisałam 210 klientów do programu lojalnościowego w ciągu roku']],
        ],
        schools: [['Technik handlowiec', 'Zespół Szkół Ekonomicznych w Lublinie', '2017', '2021']],
        skills: ['Obsługa klienta', 'Kasa fiskalna i terminal', 'Wykładanie towaru', 'Ekspozycja', 'Zwroty i reklamacje', 'Szkolenie pracowników'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B1']],
      },
    },
  },
  {
    id: 'driver', template: 'foundry',
    en: {
      slug: 'delivery-driver', job: 'Delivery driver', title: 'Driver CV example',
      description: 'Driver CV example with licence categories, routes, safety record and advice on what transport firms check first.',
      intro: 'A transport planner looks for three things before anything else: licence, qualifications in date and whether you have run this kind of route.',
      advice: [
        'Put licence categories and card expiry in their own section near the top.',
        'Say what you drove and where: vehicle weight, local or international.',
        'A clean record is worth a line, with the number of years.',
        'Include loading equipment you are certified for.',
      ],
      person: {
        name: 'Darek Malloy', title: 'HGV class 2 driver', city: 'Coventry', phone: '+44 7700 900457',
        summary: 'Delivery driver with seven years on the road, the last four in a class 2 rigid on multi-drop food routes. Clean licence, tidy paperwork and a habit of ringing ahead when traffic turns.',
        jobs: [
          ['HGV class 2 driver', 'Northfold Fresh Distribution', '02.2022', '', ['Completed 14 to 18 chilled drops a day across the Midlands with a 98% on-time rate', 'Checked vehicle and temperature logs daily with no failed audit in three years', 'Loaded and unloaded with a tail lift and pallet truck']],
          ['Van driver', 'Quickbridge Couriers', '04.2019', '01.2022', ['Delivered around 120 parcels a shift and planned the order of stops myself']],
        ],
        schools: [['Vocational driver training, category C', 'Midland Road Skills', '2021', '2021']],
        skills: ['Multi-drop routes', 'Digital tachograph', 'Load securing', 'Tail lift', 'Daily vehicle checks', 'Proof of delivery'],
        languages: [['English', 'fluent'], ['Polish', 'native']],
        extra: ['Licences and cards', ['Category B and C, clean', 'Driver CPC valid to 2030', 'Digital tachograph card']],
      },
    },
    pl: {
      slug: 'kierowca', job: 'Kierowca', title: 'CV kierowcy: przykład i wzór',
      description: 'Przykład CV kierowcy: kategorie prawa jazdy, trasy, uprawnienia i wskazówki, co firmy transportowe sprawdzają najpierw.',
      intro: 'Spedytor najpierw patrzy na trzy rzeczy: prawo jazdy, ważne uprawnienia i to, czy jeździłeś już takie trasy.',
      advice: [
        'Kategorie prawa jazdy i terminy ważności wypisz w osobnej sekcji, wysoko.',
        'Napisz, czym i gdzie jeździłeś: masa pojazdu, trasy lokalne czy międzynarodowe.',
        'Jazda bez kolizji jest warta jednej linii, z liczbą lat.',
        'Dodaj uprawnienia na sprzęt załadunkowy, który masz.',
      ],
      person: {
        name: 'Dariusz Malinowski', title: 'Kierowca kategorii C', city: 'Poznań', phone: '+48 600 000 104',
        summary: 'Kierowca z siedmioletnim stażem, od czterech lat na samochodzie ciężarowym w dystrybucji spożywczej z wieloma punktami. Bez kolizji, z porządkiem w dokumentach i nawykiem dzwonienia do klienta, gdy trasa się korkuje.',
        jobs: [
          ['Kierowca kategorii C', 'Północna Świeżość Dystrybucja', '02.2022', '', ['Realizowałem od 14 do 18 dostaw chłodniczych dziennie w Wielkopolsce, 98% na czas', 'Prowadziłem kontrole pojazdu i rejestr temperatur bez uchybień w audytach przez 3 lata', 'Obsługiwałem windę załadunkową i wózek paletowy']],
          ['Kierowca dostawczy', 'Kurierzy Szybki Most', '04.2019', '01.2022', ['Doręczałem około 120 paczek na zmianie i sam układałem kolejność punktów']],
        ],
        schools: [['Kwalifikacja wstępna przyspieszona, kategoria C', 'Ośrodek Szkolenia Trakt', '2021', '2021']],
        skills: ['Trasy wielopunktowe', 'Tachograf cyfrowy', 'Zabezpieczanie ładunku', 'Winda załadunkowa', 'Obsługa codzienna pojazdu', 'Dokumenty WZ'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'A2']],
        extra: ['Uprawnienia', ['Prawo jazdy kat. B i C', 'Kod 95 ważny do 2030', 'Karta kierowcy do tachografu']],
      },
    },
  },
  {
    id: 'nurse', template: 'minimal',
    en: {
      slug: 'nurse', job: 'Nurse', title: 'Nurse CV example',
      description: 'Registered nurse CV example with ward experience, registration, clinical skills and advice for healthcare applications.',
      intro: 'Healthcare recruiters check registration first, then whether your ward experience fits the post. Make both impossible to miss.',
      advice: [
        'State your registration and its number or status; never leave it to be asked.',
        'Give ward type, bed numbers and patient mix.',
        'List clinical competencies you are signed off for, not everything you have seen.',
        'Never include anything that could identify a patient.',
      ],
      person: {
        name: 'Grace Mbeki', title: 'Registered adult nurse', city: 'Sheffield', phone: '+44 7700 900564',
        summary: 'Registered adult nurse with six years in acute medical care. Calm in a full ward, careful with handovers and interested in moving towards practice education.',
        jobs: [
          ['Staff nurse, acute medical unit', 'Ashcombe Valley Hospital', '10.2021', '', ['Cared for up to 8 acutely ill adults per shift on a 28-bed unit', 'Mentored 7 student nurses through their placement assessments', 'Led a handover checklist that reduced missed follow-up tasks on audit from 11 to 2 a month']],
          ['Staff nurse, elderly care', 'Fernleigh House', '09.2019', '09.2021', ['Coordinated care for 24 residents and kept care plans reviewed monthly']],
        ],
        schools: [['BSc Adult Nursing', 'Sheffield Hallam University', '2016', '2019']],
        skills: ['NEWS2 observation', 'IV medication', 'Catheterisation', 'Wound care', 'Electronic patient records', 'Infection control'],
        languages: [['English', 'fluent'], ['Shona', 'native']],
        extra: ['Registration and training', ['Registered with the Nursing and Midwifery Council', 'Immediate Life Support, renewed 2026']],
      },
    },
    pl: {
      slug: 'pielegniarka', job: 'Pielęgniarka', title: 'CV pielęgniarki: przykład',
      description: 'Przykład CV pielęgniarki: oddział, prawo wykonywania zawodu, kursy i umiejętności oraz wskazówki do rekrutacji w ochronie zdrowia.',
      intro: 'Rekruter w ochronie zdrowia najpierw sprawdza prawo wykonywania zawodu, potem czy doświadczenie z oddziału pasuje. Obu rzeczy nie da się przeoczyć w dobrym CV.',
      advice: [
        'Napisz wprost, że masz prawo wykonywania zawodu.',
        'Podaj rodzaj oddziału, liczbę łóżek i profil pacjentów.',
        'Wymień kursy kwalifikacyjne i specjalistyczne z rokiem ukończenia.',
        'Nie umieszczaj niczego, co pozwalałoby rozpoznać pacjenta.',
      ],
      person: {
        name: 'Grażyna Mazur', title: 'Pielęgniarka', city: 'Łódź', phone: '+48 600 000 105',
        summary: 'Pielęgniarka z sześcioletnim doświadczeniem na oddziale internistycznym. Spokojna przy pełnym obłożeniu, skrupulatna przy przekazywaniu dyżuru, chętna rozwijać się w kierunku szkolenia praktykantów.',
        jobs: [
          ['Pielęgniarka, oddział internistyczny', 'Szpital w Dolinie Jesionów', '10.2021', '', ['Opiekowałam się nawet 14 pacjentami na dyżurze na oddziale z 32 łóżkami', 'Przeprowadziłam 7 studentek przez praktyki zawodowe', 'Wprowadziłam listę kontrolną przekazania dyżuru, która zmniejszyła liczbę pominiętych zleceń z 11 do 2 miesięcznie']],
          ['Pielęgniarka', 'Dom Opieki Paprotka', '09.2019', '09.2021', ['Koordynowałam opiekę nad 24 podopiecznymi i co miesiąc aktualizowałam plany opieki']],
        ],
        schools: [['Pielęgniarstwo, studia licencjackie', 'Uniwersytet Medyczny w Łodzi', '2016', '2019']],
        skills: ['Skala wczesnego ostrzegania', 'Leki dożylne', 'Cewnikowanie', 'Opatrywanie ran', 'Elektroniczna dokumentacja', 'Profilaktyka zakażeń'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B1']],
        extra: ['Uprawnienia i kursy', ['Prawo wykonywania zawodu pielęgniarki', 'Kurs specjalistyczny: resuscytacja krążeniowo-oddechowa, 2025']],
      },
    },
  },
  {
    id: 'accountant', template: 'ledger',
    en: {
      slug: 'accountant', job: 'Accountant', title: 'Accountant CV example',
      description: 'Accountant CV example with month-end close, systems, qualifications and advice on writing about finance work in numbers.',
      intro: 'Accounting CVs are judged on precision. Figures, systems and deadlines beat adjectives every time.',
      advice: [
        'State the size of what you closed: entities, ledger lines, turnover range.',
        'Name accounting systems and your Excel level with a concrete example.',
        'Put qualifications and exam progress where they are seen at once.',
        'Proofread dates and totals twice. A typo costs more here than elsewhere.',
      ],
      person: {
        name: 'Elena Marsh', title: 'Management accountant', city: 'Birmingham', phone: '+44 7700 900672',
        summary: 'Management accountant with six years in distribution and services. I close on time, explain variances in plain words and remove manual steps from reporting wherever a query can do them.',
        jobs: [
          ['Management accountant', 'Calder Row Supplies', '01.2022', '', ['Shortened month-end close from 9 to 5 working days', 'Prepared accounts and variance commentary for 3 companies with £22m combined turnover', 'Replaced 4 spreadsheet reconciliations with automated queries']],
          ['Accounts assistant', 'Morrow & Finch Services', '07.2019', '12.2021', ['Processed around 600 purchase invoices a month with three-way matching', 'Recovered £14,000 in duplicate supplier payments']],
        ],
        schools: [['ACCA, qualified', 'Association of Chartered Certified Accountants', '2019', '2023'], ['BA Accounting and Finance', 'Aston University', '2016', '2019']],
        skills: ['Month-end close', 'Variance analysis', 'VAT returns', 'Sage', 'Xero', 'Excel: Power Query', 'Cash flow forecasting'],
        languages: [['English', 'native'], ['Italian', 'B1']],
      },
    },
    pl: {
      slug: 'ksiegowa', job: 'Księgowa', title: 'CV księgowej: przykład i wzór',
      description: 'Przykład CV księgowej: zamknięcie miesiąca, programy, kwalifikacje i wskazówki, jak opisać pracę w finansach liczbami.',
      intro: 'CV w księgowości ocenia się za precyzję. Liczby, programy i terminy wygrywają z przymiotnikami.',
      advice: [
        'Podaj skalę: liczbę spółek, dokumentów miesięcznie, rząd obrotów.',
        'Wymień programy księgowe i poziom Excela na konkretnym przykładzie.',
        'Certyfikaty i uprawnienia umieść tak, by były widoczne od razu.',
        'Dwa razy sprawdź daty i kwoty. Literówka kosztuje tu więcej niż gdzie indziej.',
      ],
      person: {
        name: 'Elżbieta Marczak', title: 'Samodzielna księgowa', city: 'Katowice', phone: '+48 600 000 106',
        summary: 'Samodzielna księgowa z sześcioletnim doświadczeniem w dystrybucji i usługach. Zamykam miesiąc na czas, tłumaczę odchylenia zwykłym językiem i usuwam ręczne kroki z raportowania wszędzie, gdzie da się to zrobić zapytaniem.',
        jobs: [
          ['Samodzielna księgowa', 'Hurtownia Rzędowa', '01.2022', '', ['Skróciłam zamknięcie miesiąca z 9 do 5 dni roboczych', 'Prowadziłam pełne księgi 3 spółek o łącznych obrotach 90 mln zł', 'Zastąpiłam 4 uzgodnienia w arkuszach automatycznymi zapytaniami']],
          ['Młodsza księgowa', 'Biuro Rachunkowe Zięba', '07.2019', '12.2021', ['Księgowałam około 600 faktur kosztowych miesięcznie z kontrolą trzech dokumentów', 'Odzyskałam 58 000 zł z podwójnie opłaconych faktur']],
        ],
        schools: [['Finanse i rachunkowość, studia magisterskie', 'Uniwersytet Ekonomiczny w Katowicach', '2017', '2019']],
        skills: ['Zamknięcie miesiąca', 'JPK i VAT', 'CIT', 'Symfonia', 'Comarch ERP Optima', 'Excel: Power Query', 'Prognoza przepływów'],
        languages: [['Polski', 'ojczysty'], ['Angielski', 'B2']],
      },
    },
  },
];
