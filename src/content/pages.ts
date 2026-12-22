/* Copy and metadata of the template, example and guide pages. */
import type { Locale } from '@/lib/model';

export const PAGE_COPY = {
  en: {
    templates: {
      name: 'Templates', h1: 'CV templates', lead: 'Ten printable A4 templates that share one set of content. Those marked “Reads cleanly” are a single text column for application forms.',
      title: '10 free CV templates, printable A4 | CVForge', description: 'Ten free CV templates rendered from the builder, with an honest note on which ones applicant tracking systems read cleanly.',
      one: ':name CV template', alt: 'Sample CV in the :name template', use: 'Use this template', parser: 'How a parser reads it',
      safe: 'Reads cleanly. It is one text column with standard headings, so the text comes out in the order you see it.',
      styled: 'Made for human readers. Its columns or decoration can confuse some applicant tracking systems; use a single-column template for online forms.',
      best: 'Good for', get: 'What you get', getList: ['A4, one or two pages with clean page breaks', 'Eight accent colours, four font pairs, three densities', 'Matching cover letter', 'PDF, DOCX and plain text export'],
      guide: 'How applicant tracking systems read a CV', others: 'Similar templates',
      oneTitle: ':name CV template, free A4 | CVForge',
    },
    examples: {
      name: 'CV examples', h1: 'CV examples by job', lead: 'Twelve complete, made-up CVs rendered by the builder, each with advice for that job. Open one and replace the details with yours.',
      title: 'CV examples by job: 12 full samples | CVForge', description: 'Twelve full CV examples, from developer and nurse to driver and student, with advice for each job and one tap to edit in the builder.',
      use: 'Use this example', advice: 'Advice: :job', text: 'The example as text', alt: ':job CV example of :name, a made-up person', template: 'Made with the :name template', others: 'Other examples',
    },
    guides: {
      name: 'Guides', h1: 'CV and cover letter guides', lead: 'Short, practical guides. No tricks, only what you can check.',
      title: 'CV guides: writing, ATS, cover letter | CVForge', description: 'Practical guides on writing a CV, preparing it for applicant tracking systems, writing a cover letter and the Polish consent clause.',
      sources: 'Sources', cta: 'Open the builder', more: 'Read next',
    },
  },
  pl: {
    templates: {
      name: 'Szablony', h1: 'Szablony CV', lead: 'Dziesięć szablonów A4 do wydruku, które dzielą tę samą treść. Oznaczone jako czytelne dla ATS to jedna kolumna tekstu, dobra do formularzy.',
      title: '10 darmowych szablonów CV do druku | CVForge', description: 'Dziesięć darmowych szablonów CV prosto z kreatora, z uczciwą informacją, które z nich systemy ATS odczytują bez błędów.',
      one: 'Szablon CV :name', alt: 'Przykładowe CV w szablonie :name', use: 'Użyj tego szablonu', parser: 'Jak czyta go parser',
      safe: 'Czytelny dla ATS. To jedna kolumna tekstu ze standardowymi nagłówkami, więc tekst wychodzi w kolejności, w jakiej go widzisz.',
      styled: 'Dla ludzkiego oka. Kolumny lub ozdoby mogą zmylić część systemów rekrutacyjnych; do formularzy online wybierz szablon jednokolumnowy.',
      best: 'Dobry do', get: 'Co dostajesz', getList: ['A4, jedna lub dwie strony z czystym podziałem', 'Osiem kolorów, cztery pary krojów, trzy gęstości', 'Pasujący list motywacyjny', 'Eksport do PDF, DOCX i tekstu'],
      guide: 'Jak systemy ATS czytają CV', others: 'Podobne szablony',
      oneTitle: 'Szablon CV :name, darmowy A4 | CVForge',
    },
    examples: {
      name: 'Przykłady CV', h1: 'Przykłady CV według zawodu', lead: 'Dwanaście kompletnych, zmyślonych CV z kreatora, każde z radami dla danego zawodu. Otwórz i wpisz swoje dane.',
      title: 'Przykłady CV: 12 gotowych wzorów | CVForge', description: 'Dwanaście pełnych przykładów CV, od programisty i pielęgniarki po kierowcę i studenta, z radami i edycją jednym stuknięciem.',
      use: 'Użyj tego przykładu', advice: 'Rady: :job', text: 'Przykład jako tekst', alt: 'Przykład CV (:job): :name, osoba zmyślona', template: 'Wykonane w szablonie :name', others: 'Inne przykłady',
    },
    guides: {
      name: 'Poradniki', h1: 'Poradniki o CV i liście motywacyjnym', lead: 'Krótkie, praktyczne poradniki. Bez sztuczek, tylko to, co możesz sprawdzić.',
      title: 'Poradniki: CV, ATS, list, klauzula | CVForge', description: 'Praktyczne poradniki: jak napisać CV, jak przygotować je pod ATS, jak napisać list motywacyjny i jaką dodać klauzulę.',
      sources: 'Źródła', cta: 'Otwórz kreator', more: 'Czytaj dalej',
    },
  },
} satisfies Record<Locale, unknown>;
