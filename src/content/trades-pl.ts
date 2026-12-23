/* What the example pages say about each trade in Polish: words from adverts, lines before and after, questions. */
import type { Trade } from './trades';

export const TRADES_PL: Record<string, Trade> = {
  'software-developer': {
    words: ['TypeScript', 'REST i GraphQL', 'testy automatyczne', 'CI/CD', 'code review', 'chmura (AWS, Azure, GCP)', 'SQL', 'angielski w pracy'],
    pairs: [['Praca nad stroną firmową', 'Przenoszę 40 stron produktowych na renderowanie po stronie serwera, a czas wczytania na telefonie spada z 5 do 2 sekund'], ['Odpowiedzialność za naprawę błędów', 'Zamykam około 20 zgłoszeń błędów miesięcznie i do każdej poprawki dopisuję test'], ['Dobra znajomość baz danych', 'Przyspieszam zapytania PostgreSQL za wyszukiwarką: najwolniejsze z 900 do 80 ms']],
    faq: [['Czy wypisywać wszystkie technologie, z którymi miałem kontakt?', 'Nie. Wpisz te, których możesz użyć od poniedziałku, zaczynając od nazw z ogłoszenia. Starsze lub mało używane narzędzia zostaw przy projekcie, w którym się pojawiły.'], ['Czy muszę podać link do GitHuba?', 'Tylko jeśli jest co oglądać: czytelne repozytorium z opisem i testami. Pusty profil nie pomaga, a wielu dobrych programistów pracuje wyłącznie na zamkniętym kodzie.']],
  },
  student: {
    words: ['dyspozycyjność', 'praca w weekendy', 'status studenta', 'chęć do nauki', 'kontakt z klientem', 'pakiet Office', 'punktualność', 'angielski'],
    pairs: [['Jestem pracowity i chętnie się uczę', 'Od dwóch lat łączę studia dzienne z korepetycjami, 10 godzin tygodniowo'], ['Pomoc przy wydarzeniach szkolnych', 'Prowadzę punkt z biletami na koncertach szkolnych, około 200 gości na każdym'], ['Obsługa komputera', 'Excel: sortowanie, filtry i proste wykresy, użyte w ankiecie na 120 osób']],
    faq: [['Co wpisać w doświadczeniu, gdy nigdy nie pracowałem?', 'Projekty, wolontariat, koło naukowe, pomoc w rodzinnej firmie albo korepetycje. Każde opisz jak pracę: co robisz, jak często i co z tego wynikło.'], ['Czy podawać status studenta?', 'Tak, razem z planowaną datą ukończenia studiów. Przy umowie zleceniu do 26. roku życia ma on wpływ na składki, więc pracodawca i tak o niego zapyta.']],
  },
  'sales-assistant': {
    words: ['obsługa kasy i terminala', 'wykładanie towaru', 'ekspozycja', 'zwroty i reklamacje', 'plany sprzedażowe', 'inwentaryzacja', 'praca w weekendy', 'otwieranie i zamykanie sklepu'],
    pairs: [['Obsługa klientów', 'Obsługuję około 120 klientów dziennie na dwóch kasach i rozliczam kasę bez braków'], ['Dbanie o salę sprzedaży', 'Co dwa tygodnie zmieniam ekspozycję w sklepie 300 m² według planu centrali'], ['Przyjmowanie dostaw', 'Przed otwarciem rozpakowuję i metkuję trzy dostawy tygodniowo, po około 25 kartonów']],
    faq: [['Czy do pracy w sklepie potrzebne jest zdjęcie?', 'Nie. Zdjęcia nie ma wśród danych, których pracodawca może żądać od kandydata. Możesz je dodać z własnej woli.'], ['Czy potrzebuję badań sanepidowskich?', 'Przy pracy z nieopakowaną żywnością tak. Wpisz orzeczenie do celów sanitarno-epidemiologicznych, a jeśli go nie masz, napisz, że możesz je wyrobić.']],
  },
  driver: {
    words: ['prawo jazdy kat. B, C lub C+E', 'kod 95', 'karta kierowcy', 'ADR', 'obsługa windy i paleciaka', 'dokumenty WZ i CMR', 'planowanie trasy', 'jazda bez kolizji'],
    pairs: [['Rozwożenie towaru', 'Dostarczam 70 do 90 paczek dziennie autem do 3,5 t w dwóch dzielnicach'], ['Dbanie o pojazd', 'Codziennie sprawdzam auto przed trasą i od czterech lat jeżdżę bez kolizji'], ['Kontakt z klientami', 'Rozliczam gotówkę i dokumenty WZ z 25 sklepami dziennie, bez różnic']],
    faq: [['Gdzie wpisać kategorie prawa jazdy?', 'Wysoko na pierwszej stronie, z terminem ważności prawa jazdy, karty kierowcy i kodu 95. Spedytor sprawdza je, zanim przeczyta resztę.'], ['Czy pisać o punktach karnych?', 'Nie ma takiego obowiązku. Jeśli jeździsz bez punktów i kolizji, napisz to z liczbą lat, bo to jedna z mocniejszych linii w CV kierowcy.']],
  },
  nurse: {
    words: ['prawo wykonywania zawodu', 'podawanie leków', 'opatrywanie ran', 'wkłucia obwodowe', 'dokumentacja elektroniczna', 'EKG', 'kursy specjalistyczne', 'dyżury nocne'],
    pairs: [['Opieka nad pacjentami', 'Na dyżurze opiekuję się 8 do 10 pacjentami na 28-łóżkowym oddziale chirurgii'], ['Pomoc nowym osobom', 'Wprowadzam do pracy nowe pielęgniarki, cztery w ostatnim roku'], ['Prowadzenie dokumentacji', 'Prowadzę dokumentację elektroniczną i przekazuję dyżur pięcioosobowemu zespołowi']],
    faq: [['Czy podawać numer prawa wykonywania zawodu?', 'Wystarczy napisać, że je masz. Numer podasz przy zatrudnieniu, a pracodawca sprawdzi go w Centralnym Rejestrze Pielęgniarek i Położnych.'], ['Jak opisać pracę w kilku miejscach naraz?', 'Osobny wpis dla każdego pracodawcy, z wymiarem: etat, zlecenie, dyżury. Daty mogą się nakładać, w tym zawodzie to nikogo nie dziwi.']],
  },
  accountant: {
    words: ['zamknięcie miesiąca', 'uzgadnianie kont', 'JPK i VAT', 'CIT i PIT', 'KSeF', 'sprawozdanie finansowe', 'Symfonia, enova365, SAP', 'Excel: tabele przestawne'],
    pairs: [['Prowadzenie ksiąg', 'Zamykam miesiąc trzech spółek w pięć dni roboczych'], ['Obsługa faktur', 'Księguję około 900 faktur kosztowych miesięcznie, a udział przeterminowanych spadł z 12% do 3%'], ['Przygotowywanie raportów', 'Przygotowuję arkusz przepływów, z którego zarząd korzysta w każdy poniedziałek']],
    faq: [['Czy księgowa musi mieć certyfikat?', 'Od 2014 roku usługowe prowadzenie ksiąg nie wymaga certyfikatu. Dawny certyfikat Ministra Finansów, kursy SKwP lub ACCA nadal warto wpisać, bo pokazują poziom.'], ['Czy mogę wymienić firmy, których księgi prowadzę?', 'Jeśli pracujesz w biurze rachunkowym, opisz klientów przez branżę i wielkość. Ich finanse są objęte poufnością.']],
  },
  electrician: {
    words: ['świadectwo kwalifikacyjne SEP G1', 'eksploatacja i dozór (E, D)', 'pomiary i protokoły', 'rozdzielnice', 'czytanie schematów', 'automatyka', 'fotowoltaika', 'prawo jazdy kat. B'],
    pairs: [['Wykonywanie instalacji elektrycznych', 'We dwóch wykonujemy instalację w 24 mieszkaniach, od bruzd po protokół, w dziewięć tygodni'], ['Usuwanie awarii', 'Obsługuję 5 do 7 zgłoszeń dziennie, większość kończę przy pierwszej wizycie'], ['Praca w przemyśle', 'Montuję i podłączam szafy sterownicze dwóch linii pakujących według schematów']],
    faq: [['Jak zapisać uprawnienia SEP?', 'Podaj grupę, zakres, napięcie i termin: G1, E i D, do 1 kV, ważne do 05.2028. Świadectwa wydaje się na pięć lat, więc data ma znaczenie.'], ['Jak opisać własną działalność?', 'Jako jeden wpis z datami, a pod nim dwa lub trzy typowe zlecenia z ich wielkością. Dane klientów pomiń.']],
  },
  'warehouse-worker': {
    words: ['uprawnienia UDT na wózki', 'kompletacja zamówień', 'skaner', 'system WMS', 'przyjęcia i wydania', 'inwentaryzacja', 'praca zmianowa', 'WZ, PZ, CMR'],
    pairs: [['Praca na magazynie', 'Kompletuję 130 do 150 pozycji na godzinę ze skanerem, dokładność 99,6%'], ['Jazda wózkiem widłowym', 'Rozładowuję 8 do 12 naczep na zmianie, od dwóch lat bez uszkodzeń towaru'], ['Kontrola stanów', 'Liczę 300 lokalizacji tygodniowo i wyjaśniam różnice w systemie WMS']],
    faq: [['Czy podawać swoją normę?', 'Tak, jeśli ją znasz i potrafisz powtórzyć. Dopisz, czym jest pozycja w Twoim magazynie, bo drobnicy nie da się porównać z całymi kartonami.'], ['Jak wpisać pracę przez agencję?', 'Jeden wpis z nazwą agencji, datami i magazynami, w których pracujesz. Wygląda spokojniej niż sześć miejsc po dwa miesiące.']],
  },
  teacher: {
    words: ['przygotowanie pedagogiczne', 'stopień awansu zawodowego', 'podstawa programowa', 'ocenianie', 'pomoc psychologiczno-pedagogiczna', 'praca z uczniem ze SPE', 'dziennik elektroniczny', 'współpraca z rodzicami'],
    pairs: [['Nauczanie matematyki', 'Uczę matematyki w pięciu klasach, łącznie 140 uczniów'], ['Prowadzenie zajęć dodatkowych', 'Prowadzę koło robotyki, które w rok urosło z 6 do 22 uczniów'], ['Praca z uczniami ze specjalnymi potrzebami', 'Dostosowuję materiały dla siedmiorga uczniów z orzeczeniem lub opinią i sprawdzam je co semestr']],
    faq: [['Czy podawać wyniki egzaminów swoich klas?', 'Tak, zbiorczo, z rokiem i liczbą uczniów. Nie opisuj pojedynczych osób ani sytuacji, po których ktoś mógłby je rozpoznać.'], ['Gdzie wpisać szkolenia?', 'W osobnej krótkiej sekcji, tylko ostatnie lub potrzebne na stanowisku. Dwadzieścia godzinnych webinarów przesłania dwa kursy, które naprawdę się liczą.']],
  },
  'office-worker': {
    words: ['obieg dokumentów', 'prowadzenie kalendarza', 'korespondencja', 'faktury i zamówienia', 'Microsoft 365', 'organizacja podróży', 'archiwizacja', 'obsługa gości i telefonu'],
    pairs: [['Odpowiedzialność za administrację', 'Prowadzę kalendarze trzech kierowników i umawiam około 15 spotkań tygodniowo'], ['Praca z dokumentami', 'Porządkuję elektroniczne archiwum umów z czterech lat, kopię znajduję w minutę'], ['Zamawianie materiałów', 'Dwa razy w roku porównuję dostawców, koszt materiałów biurowych spadł o 14%']],
    faq: [['Jak uczciwie napisać o Excelu?', 'Wymień, co w nim robisz: tabele przestawne, WYSZUKAJ.X, miesięczny raport z dwóch źródeł. „Zaawansowany” dla każdego znaczy co innego.'], ['Czy CV do biura bez zdjęcia i koloru jest zbyt skromne?', 'Nie. Spokojna strona w jednej kolumnie pasuje do tej pracy, a porządek i brak błędów to najlepsza próbka tego, co robisz.']],
  },
  waiter: {
    words: ['obsługa stolików', 'alergeny', 'system POS', 'dobór wina', 'bankiety', 'orzeczenie sanitarno-epidemiologiczne', 'wieczory i weekendy', 'języki obce'],
    pairs: [['Obsługa gości', 'Prowadzę rewir ośmiu stolików, 60 do 80 gości wieczorem'], ['Polecanie dań', 'Znam kartę 45 win, a sprzedaż butelek w moim rewirze wzrosła o jedną piątą'], ['Praca w zespole', 'Szkolę nowych kelnerów z systemu POS i alergenów, w tym roku pięć osób']],
    faq: [['Czy wypisywać każdą restaurację i sezon?', 'Wystarczą trzy lub cztery ostatnie z datami. Pracę wakacyjną połącz w jeden wpis: miejsce, miesiące i rodzaj obsługi.'], ['Książeczka czy orzeczenie?', 'Dawną książeczkę zastąpiło orzeczenie lekarskie do celów sanitarno-epidemiologicznych. W ogłoszeniach nadal pada stara nazwa, więc możesz podać obie.']],
  },
  'project-manager': {
    words: ['zakres, harmonogram, budżet', 'interesariusze', 'rejestr ryzyk', 'Agile, Scrum, PRINCE2', 'współpraca z dostawcami', 'Jira lub MS Project', 'zarządzanie zmianą', 'raportowanie do zarządu'],
    pairs: [['Zarządzanie projektami', 'Prowadzę wdrożenie systemu magazynowego dla 180 osób: 11 miesięcy, budżet 1,6 mln zł, 3% oszczędności'], ['Kontakt z interesariuszami', 'Uzgadniam jeden zakres z pięcioma działami i zamrażam go do pierwszego wydania'], ['Obsługa ryzyk', 'Wykrywam opóźnienie dostawcy osiem tygodni wcześniej i zamieniam kolejność dwóch etapów']],
    faq: [['Czy mogę podać budżety i nazwy klientów?', 'Najpierw sprawdź umowę. Bezpieczna forma to rząd wielkości i branża: system dla sieci handlowej, budżet powyżej miliona złotych.'], ['Czy certyfikat wystarczy bez doświadczenia?', 'Otwiera część drzwi. Obok niego opisz zadanie, które prowadzisz, nawet małe: ludzie, termin i wynik.']],
  },
  cook: {
    words: ['HACCP', 'orzeczenie sanitarno-epidemiologiczne', 'kuchnia ciepła lub zimna', 'przygotowanie i porcjowanie', 'alergeny', 'zamawianie towaru', 'praca w weekendy', 'układanie menu'],
    pairs: [['Gotowanie dań z karty', 'Prowadzę sekcję ciepłą przy 120 wydaniach wieczorem'], ['Dbanie o czystość w kuchni', 'Codziennie uzupełniam karty temperatur, dwie kontrole sanepidu bez uwag'], ['Pomoc w zamówieniach', 'Zamawiam mięso i ryby, straty spadły z 9% do 5%']],
    faq: [['Czy dodać do CV zdjęcia dań?', 'Nie na samej kartce. Lepiej działa link lub kod QR do małej galerii, a plik pozostaje czytelny.'], ['Jak opisać pracę bez szkoły gastronomicznej?', 'Przez sekcje, które prowadzisz, i liczbę wydań. Kursy dodaj z rokiem, po doświadczeniu.']],
  },
  hairdresser: {
    words: ['strzyżenie damskie i męskie', 'balejaż, sombre, refleksy', 'korekta koloru', 'konsultacja', 'keratynowe prostowanie', 'Booksy', 'sprzedaż kosmetyków', 'stali klienci'],
    pairs: [['Strzyżenie i farbowanie', 'Przyjmuję 7 do 9 klientów dziennie, około połowy na koloryzację'], ['Dobry kontakt z klientem', 'Dwie osoby na trzy umawiają kolejną wizytę przed wyjściem'], ['Udział w szkoleniach', 'Kończę trzy szkolenia z koloryzacji w dwa lata i uczę balejażu młodsze osoby w salonie']],
    faq: [['Jak pokazać swoje prace?', 'Podlinkuj galerię z 10 do 15 zdjęciami w dobrym świetle, przed i po, za zgodą klientów. Link daj w kontakcie, a na wydruku kod QR.'], ['Czy pisać, że klienci przyjdą za mną?', 'Możesz podać, ilu stałych klientów obsługujesz. Nie obiecuj, że ich przyprowadzisz, bo obecna umowa może tego zabraniać.']],
  },
  receptionist: {
    words: ['meldowanie gości', 'Opera, KWHotel, Mews', 'telefon i e-mail', 'rejestr wejść', 'faktury i płatności', 'reklamacje', 'angielski, niemiecki', 'praca zmianowa'],
    pairs: [['Witanie gości', 'Melduję do 80 osób na zmianie w hotelu na 140 pokoi'], ['Odbieranie telefonów', 'Odbieram około 90 połączeń dziennie i łączę je za pierwszym razem'], ['Rozwiązywanie problemów', 'Większość skarg załatwiam przy ladzie, a ocena hotelu wzrosła w rok z 8,4 do 8,9']],
    faq: [['Hotel, przychodnia i biuro: czy to jedno CV?', 'Jedna podstawa i trzy wersje. Do hotelu na początek daj system rezerwacji i języki, do przychodni poufność i umawianie wizyt, do biura gości i korespondencję.'], ['Jak udowodnić znajomość języka?', 'Podaj poziom i użycie: niemiecki B2, codzienne rozmowy telefoniczne z gośćmi. Certyfikat pomaga, ale codzienne użycie przekonuje bardziej.']],
  },
  'customer-service': {
    words: ['telefon, czat, e-mail', 'CRM', 'rozwiązanie przy pierwszym kontakcie', 'reklamacje', 'SLA', 'sprzedaż dodatkowa', 'praca z kilkoma systemami', 'języki obce'],
    pairs: [['Pomoc klientom', 'Obsługuję 45 do 55 kontaktów dziennie przez telefon i czat, ocena 4,7 na 5'], ['Rozpatrywanie reklamacji', 'Zamykam 8 na 10 reklamacji przy pierwszym kontakcie, średnia zespołu to 7'], ['Praca w CRM', 'Piszę szablony odpowiedzi dla zespołu, 20 z nich skróciło średnią odpowiedź o dwie minuty']],
    faq: [['Jakie liczby mogę podać?', 'Własne wyniki z ocen lub raportów, razem z okresem. Nie kopiuj wewnętrznych zestawień i nie wymieniaj klientów.'], ['Jak przejść ze słuchawki na inne stanowisko?', 'Pokaż to, co da się przenieść: produkt, który znasz na wylot, szkolenie innych, usprawniony proces. Umieść to nad liczbą połączeń.']],
  },
  'graphic-designer': {
    words: ['portfolio', 'Figma', 'Illustrator, Photoshop, InDesign', 'identyfikacja wizualna', 'przygotowanie do druku', 'formaty do social mediów', 'typografia', 'praca z briefem'],
    pairs: [['Projektowanie grafik do social mediów', 'Tworzę zestaw 30 szablonów, z którym dział marketingu publikuje bez czekania na grafika'], ['Tworzenie logotypów', 'Prowadzę odświeżenie marki sieci piekarni: logo, 12 opakowań i szyldy 9 sklepów'], ['Przygotowanie plików do druku', 'Oddaję do druku 40 katalogów rocznie, bez dodruku z powodu błędu w pliku']],
    faq: [['Czy CV grafika może być kolorowe?', 'Tak, jeśli da się je wygodnie czytać. Do formularzy online trzymaj prostą, jednokolumnową kopię, bo program czyta tekst, a wygląd pomija.'], ['Ile projektów pokazać w portfolio?', 'Sześć do dziesięciu skończonych, każdy z zadaniem, Twoim udziałem i efektem. Usuń to, czego nie chcesz już robić.']],
  },
  'marketing-specialist': {
    words: ['budżet kampanii', 'Google Ads i Meta Ads', 'GA4', 'SEO', 'automatyzacja e-maili', 'plan treści', 'koszt pozyskania', 'testy A/B'],
    pairs: [['Prowadzenie kampanii', 'Prowadzę Google Ads z budżetem 60 tys. zł miesięcznie, koszt zamówienia spadł w pół roku o 22%'], ['Pisanie tekstów', 'Publikuję 3 artykuły miesięcznie, 9 z nich daje połowę ruchu z wyszukiwarki'], ['Wysyłka newslettera', 'Dzielę bazę 18 tys. adresów na cztery grupy, liczba kliknięć wzrosła dwukrotnie']],
    faq: [['Co, jeśli nie mogę ujawnić liczb?', 'Pisz o zmianie zamiast o kwotach: koszt zamówienia niższy o jedną piątą. Dodaj, co do tego doprowadziło, bo sposób jest ważniejszy od liczby.'], ['Czy polubienia i obserwujący się liczą?', 'Tylko wtedy, gdy celem był zasięg. Dla większości pracodawców więcej mówią zapytania, zamówienia lub zapisy.']],
  },
  'hr-specialist': {
    words: ['rekrutacja od briefu do oferty', 'onboarding', 'Kodeks pracy', 'kadry i płace', 'ATS', 'Płatnik i ZUS', 'RODO', 'plan szkoleń'],
    pairs: [['Rekrutacja pracowników', 'Obsadzam około 46 stanowisk rocznie, średnio w 31 dni'], ['Prowadzenie dokumentacji', 'Prowadzę akta 220 pracowników, audyt zewnętrzny wskazał dwie drobne uwagi'], ['Organizacja szkoleń', 'Układam dwutygodniowy plan wdrożenia, odejścia w pierwszych trzech miesiącach spadły z 18% do 9%']],
    faq: [['Kadry i rekrutacja: pokazać jedno i drugie?', 'Zacznij od tego, czego dotyczy ogłoszenie, a drugie zostaw w jednym wpisie. Wyjątkiem jest stanowisko ogólne, wtedy oba idą na górę.'], ['Jak pisać o zwolnieniach i sporach?', 'Przez skalę i rolę, bez nazwisk i szczegółów: wsparcie kierowników w 12 sprawach. Dyskrecja też jest tu sprawdzana.']],
  },
  'car-mechanic': {
    words: ['diagnostyka komputerowa', 'silnik i rozrząd', 'hamulce i zawieszenie', 'certyfikat F-gazy (klimatyzacja)', 'auta elektryczne i hybrydowe', 'przeglądy serwisowe', 'SEP do 1 kV', 'prawo jazdy kat. B'],
    pairs: [['Naprawa samochodów', 'Kończę 4 do 6 napraw dziennie, od hamulców po rozrządy, głównie grupa VW i Ford'], ['Diagnostyka', 'Szukam usterek z VCDS i oscyloskopem, wracają 2 auta na 100'], ['Kontakt z klientem', 'Omawiam kosztorys przed naprawą, a po niej pokazuję wymienione części']],
    faq: [['Czy wymieniać wszystkie marki?', 'Podaj dwie lub trzy, które znasz najlepiej, a resztę w jednej linii. Warsztat chce wiedzieć, co weźmiesz bez pomocy.'], ['Czy własny projekt w garażu jest wart wpisu?', 'Na początku kariery tak. Napisz, co robisz samodzielnie, np. remont silnika, i od kiedy auto po nim jeździ.']],
  },
  cleaner: {
    words: ['biura, hotele, domy', 'szorowarka', 'środki chemiczne i karty charakterystyki', 'sprzątanie bieżące i gruntowne', 'mycie okien', 'zmiana poranna lub nocna', 'referencje', 'dyskrecja'],
    pairs: [['Sprzątanie pokoi', 'Przygotowuję 14 do 16 pokoi hotelowych na zmianie według standardu obiektu'], ['Sprzątanie biura', 'We dwie osoby utrzymujemy 1200 m² biur, pięć wieczorów w tygodniu'], ['Obsługa maszyn', 'Prowadzę szorowarkę w sklepie 2000 m² i dbam o jej akumulatory i szczotki']],
    faq: [['Czy do sprzątania w ogóle potrzebne jest CV?', 'W prywatnych domach często wystarcza telefon. Hotele, szpitale i firmy sprzątające zwykle o nie proszą, a jedna czytelna strona w zupełności im wystarczy.'], ['Jak opisać pracę u osób prywatnych?', 'Bez nazwisk i adresów: trzy domy, raz w tygodniu, od 2021 roku. Dopisz, że referencje są na życzenie.']],
  },
  'security-guard': {
    words: ['kwalifikowany pracownik ochrony', 'kontrola dostępu', 'monitoring', 'obchody', 'raporty ze zdarzeń', 'pierwsza pomoc', 'zmiany 12- i 24-godzinne', 'opanowanie'],
    pairs: [['Ochrona budynku', 'Kontroluję wejścia do biurowca, 600 osób dziennie, w nocy samodzielnie'], ['Obsługa kamer', 'Obserwuję obraz z 48 kamer i piszę 5 do 8 notatek tygodniowo'], ['Reagowanie na zdarzenia', 'Kieruję ewakuacją piętra, na ćwiczeniach budynek jest pusty w sześć minut']],
    faq: [['Gdzie umieścić wpis na listę kwalifikowanych pracowników?', 'Pod nazwiskiem albo jako pierwszą umiejętność. Bez wpisu części zadań nie można Ci powierzyć, więc to pierwsza sprawdzana rzecz.'], ['Czy pisać o orzeczeniu o niepełnosprawności?', 'Informacja o zdrowiu nie musi trafić do CV. Część ogłoszeń w ochronie wprost o nią pyta; wtedy możesz podać sam fakt posiadania orzeczenia, bez przyczyny.']],
  },
  'production-worker': {
    words: ['obsługa maszyn', 'montaż według rysunku', 'kontrola jakości', 'CNC', '5S i lean', 'BHP', 'praca na trzy zmiany', 'pakowanie i etykietowanie'],
    pairs: [['Praca na linii produkcyjnej', 'Obsługuję linię rozlewniczą 6000 butelek na godzinę i przezbrajam ją w 25 minut'], ['Kontrola jakości', 'Mierzę suwmiarką co pięćdziesiąty detal, udział braków spadł z 2,4% do 1,1%'], ['Przestrzeganie BHP', 'Pięć lat pracy bez wypadku, udzielam pierwszej pomocy na zmianie']],
    faq: [['Czy podawać modele maszyn?', 'Tak, jeśli obsługujesz je samodzielnie. Nazwa i typ sterowania mówią brygadziście więcej niż „operator maszyn”.'], ['Jak przejść z linii na brygadzistę?', 'Pokaż, gdzie już prowadzisz ludzi: szkolenie nowych, zastępowanie brygadzisty, raport ze zmiany. Po jednej linii, z liczbą osób.']],
  },
  'construction-worker': {
    words: ['czytanie rysunków', 'szalunki i betonowanie', 'murowanie, sucha zabudowa', 'badania wysokościowe', 'rusztowania', 'elektronarzędzia', 'uprawnienia na maszyny', 'własny dojazd'],
    pairs: [['Praca na budowach', 'Montuję 40 do 50 m² płyt g-k dziennie, ostatnio w trzech blokach'], ['Pomoc przy betonowaniu', 'W czwórkę robimy szalunki stropu i schodów szkoły'], ['Wykończenia wnętrz', 'Układam glazurę w około 60 łazienkach rocznie, przy odbiorze poprawiam cztery']],
    faq: [['Jak opisać pracę u wielu wykonawców?', 'Według budów, a nie firm: miejscowość, rok, wielkość budynku i Twój udział. Wystarczą trzy dobre przykłady.'], ['Jakie uprawnienia dopisać?', 'Te z aktualną datą: montaż rusztowań, obsługa maszyn, badania do pracy na wysokości powyżej 3 m. Przy każdym podaj miesiąc ważności.']],
  },
};
