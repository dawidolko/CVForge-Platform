/* Copy and metadata of the template, example and guide pages. */
import type { Locale } from '@/lib/model';

export const PAGE_COPY = {
  en: {
    templates: {
      name: 'Templates', h1: 'CV templates', lead: 'Every template is drawn separately and filled with the same sample, so you can compare them fairly. Your own text moves between them without changes.',
      title: 'CV templates: 25 free designs | CVForge', description: 'Free CV templates: classic, modern, with photo, two columns, creative, academic and for ATS. See each filled in and open it in the editor.', jump: 'Kinds of templates',
      groups: { classic: 'Quiet layouts that suit almost every employer.', modern: 'Clear structure, a little colour, short facts easy to find.', photo: 'The photo is part of the design, not an afterthought.', columns: 'Short facts in a narrow column, the story in the wide one. For people rather than forms.', creative: 'For trades where the page itself is a sample of taste.', academic: 'Room for publications, grants and teaching, over several pages.', ats: 'One plain column for online forms and long careers.' },
      change: 'What you can change', changeText: 'Colour, 12 fonts, type size, line height, margins, spacing, heading style, points, icons, dates, A4 or US Letter. Any part can be dragged on the sheet.', usedIn: 'Examples in this template',
      facts: { columns: 'Layout', one: 'One column', two: 'Two columns', photo: 'Photo', left: 'left', right: 'right', side: 'in the side column', shapes: { circle: 'circle', rounded: 'rounded', square: 'square', portrait: '35:45' }, fonts: 'Fonts', dates: 'Dates', entry: { right: 'on the right', left: 'in their own column', under: 'under the employer', rail: 'on a time line' }, skills: 'Skills', tags: { inline: 'in one line', chips: 'as tags', list: 'as a list' }, parser: 'Good for online forms', yes: 'Yes', no: 'Better for people' },
      one: ':name CV template', alt: 'Sample CV in the :name template', use: 'Use this template', parser: 'How a parser reads it',
      safe: 'Reads cleanly. It is one text column with standard headings, so the text comes out in the order you see it.',
      styled: 'Made for human readers. Its columns or decoration can confuse some applicant tracking systems; use a single-column template for online forms.',
      best: 'Good for',
      guide: 'How applicant tracking systems read a CV', others: 'Similar templates',
      oneTitle: ':name CV template, free A4 | CVForge',
    },
    examples: {
      name: 'CV examples', h1: 'CV examples by job', lead: 'Twenty-four complete CVs of made-up people, each with advice for that job. Open one in the editor and replace the details with yours.',
      title: 'CV examples by job: 24 full samples | CVForge', description: '24 full CV examples, from nurse and driver to cook, mechanic and student, with advice for each job and one click to edit them.', check: 'Check your CV',
      use: 'Use this example', advice: 'Advice: :job', text: 'The example as text', alt: ':job CV example of :name, a made-up person', template: 'Made with the :name template', others: 'Other examples', jump: 'Fields', faq: 'Questions',
      words: 'Words from adverts for this job', wordsText: 'Use the ones that are true for you, written the way the advert writes them.', pairs: 'From vague to concrete', pairsText: 'The figures are made up. Put in your own, only ones you can explain in an interview.', weak: 'Says little', better: 'Says something',
    },
    guides: {
      name: 'Guides', h1: 'CV and cover letter guides', lead: 'Short, practical guides. No tricks, only what you can check.',
      title: 'CV guides: writing, ATS, cover letter | CVForge', description: 'Practical guides on writing a CV, preparing it for applicant tracking systems, writing a cover letter and the Polish consent clause.',
      sources: 'Sources', toc: 'On this page', faq: 'Questions', cta: 'Open the editor', more: 'Read next',
    },
  },
  pl: {
    templates: {
      name: 'Szablony', h1: 'Szablony CV', lead: 'Każdy szablon jest narysowany osobno i wypełniony tą samą treścią, więc możesz je uczciwie porównać. Twój tekst przechodzi między nimi bez zmian.',
      title: 'Szablony CV: 25 darmowych wzorów | CVForge', description: 'Darmowe szablony CV: klasyczne, nowoczesne, ze zdjęciem, dwukolumnowe, kreatywne, akademickie i pod ATS. Zobacz wypełnione i otwórz w kreatorze.', jump: 'Rodzaje szablonów',
      groups: { classic: 'Spokojne układy, które pasują do prawie każdego pracodawcy.', modern: 'Czytelna budowa, trochę koloru, krótkie fakty łatwe do znalezienia.', photo: 'Zdjęcie jest częścią projektu, a nie dodatkiem.', columns: 'Krótkie fakty w wąskiej kolumnie, historia w szerokiej. Raczej dla ludzi niż formularzy.', creative: 'Do zawodów, w których sama kartka jest próbką gustu.', academic: 'Miejsce na publikacje, granty i dydaktykę, także na kilku stronach.', ats: 'Jedna prosta kolumna do formularzy online i długiej kariery.' },
      change: 'Co możesz zmienić', changeText: 'Kolor, 12 krojów, wielkość pisma, interlinię, marginesy, odstępy, styl nagłówków, punktory, ikony, daty, format A4 lub US Letter. Każdy element przeciągniesz na kartce.', usedIn: 'Wzory w tym szablonie',
      facts: { columns: 'Układ', one: 'Jedna kolumna', two: 'Dwie kolumny', photo: 'Zdjęcie', left: 'z lewej', right: 'z prawej', side: 'w bocznej kolumnie', shapes: { circle: 'koło', rounded: 'zaokrąglone', square: 'kwadrat', portrait: '35:45' }, fonts: 'Kroje', dates: 'Daty', entry: { right: 'po prawej', left: 'w osobnej kolumnie', under: 'pod nazwą firmy', rail: 'na osi czasu' }, skills: 'Umiejętności', tags: { inline: 'w wierszu', chips: 'jako etykiety', list: 'jako lista' }, parser: 'Do formularzy online', yes: 'Tak', no: 'Raczej dla ludzi' },
      one: 'Szablon CV :name', alt: 'Przykładowe CV w szablonie :name', use: 'Użyj tego szablonu', parser: 'Jak czyta go parser',
      safe: 'Czytelny dla ATS. To jedna kolumna tekstu ze standardowymi nagłówkami, więc tekst wychodzi w kolejności, w jakiej go widzisz.',
      styled: 'Dla ludzkiego oka. Kolumny lub ozdoby mogą zmylić część systemów rekrutacyjnych; do formularzy online wybierz szablon jednokolumnowy.',
      best: 'Dla kogo',
      guide: 'Jak systemy ATS czytają CV', others: 'Podobne szablony',
      oneTitle: 'Szablon CV :name, darmowy A4 | CVForge',
    },
    examples: {
      name: 'Wzory CV', h1: 'Wzory CV według zawodu', lead: 'Dwadzieścia cztery kompletne CV zmyślonych osób, każde z radami dla danego zawodu. Otwórz wybrane w kreatorze i wpisz swoje dane.',
      title: 'Wzór CV dla 24 zawodów, do edycji | CVForge', description: 'Gotowe wzory CV: od pielęgniarki i kierowcy po kucharza, mechanika i studenta, z radami i edycją jednym kliknięciem.', check: 'Sprawdź swoje CV',
      use: 'Użyj tego przykładu', advice: 'Rady: :job', text: 'Przykład jako tekst', alt: 'Przykład CV (:job): :name, osoba zmyślona', template: 'Wykonane w szablonie :name', others: 'Inne przykłady', jump: 'Dziedziny', faq: 'Pytania',
      words: 'Słowa z ogłoszeń na to stanowisko', wordsText: 'Wybierz te, które są o Tobie prawdą, i zapisz je tak jak w ogłoszeniu.', pairs: 'Z ogólnika w konkret', pairsText: 'Liczby są zmyślone. Wstaw własne, tylko takie, które wyjaśnisz na rozmowie.', weak: 'Mówi niewiele', better: 'Mówi coś o Tobie',
    },
    guides: {
      name: 'Poradniki', h1: 'Poradniki o CV i liście motywacyjnym', lead: 'Krótkie, praktyczne poradniki. Bez sztuczek, tylko to, co możesz sprawdzić.',
      title: 'Poradniki: CV, ATS, list, klauzula | CVForge', description: 'Praktyczne poradniki: jak napisać CV, jak przygotować je pod ATS, jak napisać list motywacyjny i jaką dodać klauzulę.',
      sources: 'Źródła', toc: 'Na tej stronie', faq: 'Pytania', cta: 'Otwórz kreator', more: 'Czytaj dalej',
    },
  },
} satisfies Record<Locale, unknown>;
