/* Copy of the shared shell and the landing page in both languages. */
import type { Locale } from '@/lib/model';

export const SITE_COPY = {
  en: {
    skip: 'Skip to content', nav: 'Main', menu: 'Menu', close: 'Close menu',
    templates: 'Templates', examples: 'CV examples', guides: 'Guides', open: 'Build my CV', builder: 'Builder',
    other: 'Polski', toDark: 'Switch to dark theme', toLight: 'Switch to light theme', home: 'Home',
    support: { label: 'Support', lead: 'Like it? Support development', install: 'Install app', newTab: '(opens in a new tab)', hint: 'On iPhone or iPad, tap Share, then Add to Home Screen.', gh: 'monthly or one-time', bc: 'one-time tip in PLN' },
    footer: { about: 'A CV builder that runs entirely in your browser. No account, no upload.', author: 'Author', code: 'Source code', rights: 'All rights reserved.', madeUp: 'People and companies in the examples are made up.' },
    meta: { title: 'Free CV builder with ATS check | CVForge', description: 'Build a CV in your browser, see what the ATS robot reads, match a job advert and save it as PDF or DOCX. Free, no account, nothing uploaded.' },
    hero: {
      h1: ['Free', 'CV', 'builder', 'that', 'shows', 'what', 'the', 'robot', 'reads'],
      lead: 'Fill in the form and watch the sheet forge itself. Ten templates, an honest ATS check, PDF and DOCX. Your data stays on this device.',
      cta: 'Build my CV', second: 'See the templates',
      facts: ['No account', 'Nothing uploaded', 'Free'],
      score: 'ATS readiness', reads: 'What the parser reads', pause: 'Pause animation', play: 'Play animation',
      scene: 'Animated preview: a sample CV fills in, changes template and is scanned as a parser would read it.',
    },
    rack: { h: 'Ten templates, real sheets', lead: 'Every picture here is the builder’s own output. One set of content moves between all of them.', safe: 'Reads cleanly', styled: 'For human readers', all: 'Compare all templates' },
    robot: {
      h: 'See your CV the way the software does',
      lead: 'Applicant tracking systems strip the design and keep the text. The builder shows that text beside your sheet, in reading order, and every fault is a jump to the field that causes it.',
      cta: 'Try it on your CV', caption: 'Sample with three faults',
    },
    tools: {
      h: 'Proofed before you send it',
      items: [
        ['Job match', 'Paste the advert. See which of its words your CV has, in which section, and add the missing ones that are true of you.'],
        ['Line coach', 'Each bullet is checked for a verb, a number and length. It offers patterns with blanks and never invents a fact.'],
        ['A version for every job', 'Keep several CVs side by side, duplicate one, tailor it and keep the original.'],
        ['Matching cover letter', 'The same header, type and colour, so the two files look like one application.'],
        ['PDF, DOCX, text, JSON', 'Print to PDF, export a plain Word file or text for web forms, and move data with JSON Resume.'],
        ['Bring your old CV', 'Import a PDF and review what was recognised: contact, experience, education and skills.'],
      ],
    },
    jobs: { h: 'CV examples by job', lead: 'Full, filled-in examples with advice for that trade. One tap puts one in the builder.' },
    guidesH: 'Guides',
    faq: {
      h: 'Questions and answers',
      items: [
        ['Does my data go anywhere?', 'No. The site has no server that could receive it. Your CVs are stored in this browser only, and leave it when you export a file yourself.'],
        ['How do I save the CV as a PDF?', 'Press Export, then PDF. In the print window choose “Save as PDF”. The preview and the printed page are the same element.'],
        ['Is the ATS score a guarantee?', 'No. No tool can know how a particular employer’s system behaves. The score counts twelve things you can check yourself, and each rule says what it looked at.'],
        ['Which template should I pick?', 'For online application forms pick one marked “Reads cleanly”: a single text column. The others are meant for a person who opens the file.'],
        ['Can I come back next week?', 'Yes, on the same device and browser. Export a JSON backup before clearing browser data or changing computers.'],
      ],
    },
    closing: { h: 'Strike while it is hot', lead: 'The builder opens with a sample, so you can see every part before typing a word.' },
  },
  pl: {
    skip: 'Przejdź do treści', nav: 'Główna', menu: 'Menu', close: 'Zamknij menu',
    templates: 'Szablony', examples: 'Przykłady CV', guides: 'Poradniki', open: 'Stwórz CV', builder: 'Kreator',
    other: 'English', toDark: 'Włącz ciemny motyw', toLight: 'Włącz jasny motyw', home: 'Strona główna',
    support: { label: 'Wesprzyj', lead: 'Podoba Ci się? Wesprzyj rozwój', install: 'Zainstaluj aplikację', newTab: '(otwiera się w nowej karcie)', hint: 'Na iPhonie lub iPadzie stuknij Udostępnij, a potem „Do ekranu początkowego”.', gh: 'co miesiąc lub jednorazowo', bc: 'jednorazowo, BLIK lub kartą' },
    footer: { about: 'Kreator CV działający w całości w Twojej przeglądarce. Bez konta i bez wysyłania danych.', author: 'Autor', code: 'Kod źródłowy', rights: 'Wszelkie prawa zastrzeżone.', madeUp: 'Osoby i firmy w przykładach są zmyślone.' },
    meta: { title: 'Darmowy kreator CV online z testem ATS | CVForge', description: 'Stwórz CV w przeglądarce, zobacz, co czyta robot ATS, dopasuj je do ogłoszenia i zapisz PDF lub DOCX. Za darmo, bez konta i wysyłania danych.' },
    hero: {
      h1: ['Kreator', 'CV', 'online,', 'który', 'pokazuje,', 'co', 'czyta', 'robot'],
      lead: 'Wypełnij formularz i patrz, jak arkusz wykuwa się sam. Dziesięć szablonów, uczciwy test ATS, PDF i DOCX. Dane zostają na tym urządzeniu.',
      cta: 'Stwórz CV', second: 'Zobacz szablony',
      facts: ['Bez konta', 'Nic nie jest wysyłane', 'Za darmo'],
      score: 'Gotowość pod ATS', reads: 'Co czyta parser', pause: 'Zatrzymaj animację', play: 'Wznów animację',
      scene: 'Animowany podgląd: przykładowe CV wypełnia się, zmienia szablon i jest skanowane tak, jak czyta je parser.',
    },
    rack: { h: 'Dziesięć szablonów, prawdziwe arkusze', lead: 'Każdy obrazek to wynik pracy kreatora. Ta sama treść przechodzi między wszystkimi.', safe: 'Czytelny dla ATS', styled: 'Dla ludzkiego oka', all: 'Porównaj wszystkie szablony' },
    robot: {
      h: 'Zobacz swoje CV tak, jak widzi je program',
      lead: 'Systemy rekrutacyjne zdejmują wygląd i zostawiają tekst. Kreator pokazuje ten tekst obok arkusza, w kolejności czytania, a każdy błąd to skok do pola, które go powoduje.',
      cta: 'Sprawdź swoje CV', caption: 'Przykład z trzema błędami',
    },
    tools: {
      h: 'Korekta przed wysłaniem',
      items: [
        ['Dopasowanie do ogłoszenia', 'Wklej ogłoszenie. Zobacz, które słowa masz i w której sekcji, i dodaj brakujące, jeśli są o Tobie prawdą.'],
        ['Trener punktów', 'Każdy punkt jest sprawdzany pod kątem czasownika, liczby i długości. Podsuwa wzory z lukami i nie wymyśla faktów.'],
        ['Wersja pod każdą ofertę', 'Trzymaj kilka CV obok siebie, powiel jedno, dopasuj je i zachowaj oryginał.'],
        ['Pasujący list motywacyjny', 'Ten sam nagłówek, kroje i kolor, więc oba pliki wyglądają jak jedna aplikacja.'],
        ['PDF, DOCX, tekst, JSON', 'Wydrukuj do PDF, pobierz prosty plik Word lub sam tekst do formularzy i przenoś dane przez JSON Resume.'],
        ['Zabierz stare CV', 'Zaimportuj PDF i sprawdź, co udało się rozpoznać: kontakt, doświadczenie, wykształcenie i umiejętności.'],
      ],
    },
    jobs: { h: 'Przykłady CV według zawodu', lead: 'Pełne, wypełnione przykłady z radami dla danej branży. Jednym stuknięciem trafiają do kreatora.' },
    guidesH: 'Poradniki',
    faq: {
      h: 'Pytania i odpowiedzi',
      items: [
        ['Czy moje dane gdzieś trafiają?', 'Nie. Strona nie ma serwera, który mógłby je odebrać. CV są zapisane tylko w tej przeglądarce i opuszczają ją, gdy sam wyeksportujesz plik.'],
        ['Jak zapisać CV jako PDF?', 'Wybierz Eksport, potem PDF. W oknie drukowania wskaż „Zapisz jako PDF”. Podgląd i wydruk to ten sam element.'],
        ['Czy wynik ATS to gwarancja?', 'Nie. Żadne narzędzie nie wie, jak działa system konkretnego pracodawcy. Wynik liczy dwanaście rzeczy, które możesz sprawdzić sam, a każda reguła mówi, na co patrzyła.'],
        ['Który szablon wybrać?', 'Do formularzy rekrutacyjnych wybierz oznaczony jako czytelny dla ATS: to jedna kolumna tekstu. Pozostałe są dla człowieka, który otwiera plik.'],
        ['Czy mogę wrócić za tydzień?', 'Tak, na tym samym urządzeniu i w tej samej przeglądarce. Przed czyszczeniem danych lub zmianą komputera zapisz kopię JSON.'],
      ],
    },
    closing: { h: 'Kuj, póki gorące', lead: 'Kreator otwiera się z przykładem, więc zobaczysz każdą część, zanim cokolwiek wpiszesz.' },
  },
} satisfies Record<Locale, unknown>;
