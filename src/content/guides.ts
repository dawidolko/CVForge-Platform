/* The four guides in both languages. Legal statements go no further than the sources they name.
   Guide: picture: the template shown beside the text; open: the state the button opens the editor in. */
import type { Locale } from '@/lib/model';

import type { TemplateId } from '@/lib/model';
import { GUIDE_EXTRA } from './guides-extra';
import { MORE_GUIDES } from './guides-more';

export type Section = { h: string; p?: string[]; list?: string[]; quote?: string; table?: string[][] };
export type GuideText = {
  slug: string; name: string; h1: string; title: string; description: string; intro: string;
  sections: Section[]; sources?: [string, string][]; faq?: [string, string][];
};
export type Guide = { id: string; picture?: TemplateId; open?: string } & Record<Locale, GuideText>;

const EURLEX_EN: [string, string] = ['Regulation (EU) 2016/679 (GDPR), EUR-Lex', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj'];
const EURLEX_PL: [string, string] = ['Rozporządzenie (UE) 2016/679 (RODO), EUR-Lex', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=pl'];
const KP_PL: [string, string] = ['Kodeks pracy (Dz.U. 1974 nr 24 poz. 141), ISAP: art. 22¹, 22¹a, 22¹b', 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141'];
const KP_EN: [string, string] = ['Polish Labour Code (Dz.U. 1974 no. 24 item 141), ISAP, in Polish: art. 22¹, 22¹a, 22¹b', KP_PL[1]];

const BASE: Guide[] = [
  {
    id: 'write',
    en: {
      slug: 'how-to-write-a-cv', name: 'How to write a CV', h1: 'How to write a CV',
      title: 'How to write a CV: structure and examples | CVForge',
      description: 'How to write a CV step by step: what goes where, how to write bullet points with results, length, photo and the mistakes to avoid.',
      intro: 'A CV has one job: to get you a conversation. It is read quickly, so the order and the first words of each line matter more than the design.',
      sections: [
        { h: 'The order that works', p: ['Start with what identifies you and what you are applying for, then prove it.'], list: ['Name, job title, phone, e-mail, town', 'A profile of three or four sentences', 'Work experience, newest first', 'Education and certificates', 'Skills and languages'] },
        { h: 'A profile that says something', p: ['Name your trade, the years, the setting and what you want next. Skip “hard-working team player”: everyone writes it and nobody can check it.'], quote: 'Sales assistant with four years on busy shop floors. Comfortable opening, closing and training new starters. Looking for a full-time role with weekends.' },
        { h: 'Bullet points with results', p: ['Open with a verb, say what you did, then how much or how often. A number you can defend in an interview is worth more than a round impressive one.'], list: ['Weak: Responsible for deliveries', 'Better: Completed 14 to 18 chilled deliveries a day with a 98% on-time rate'] },
        { h: 'Length, photo and dates', p: ['One page is enough for most people with less than ten years of work. Use two when the second page earns its place.', 'Whether to add a photo depends on the country. In the United Kingdom and the United States it is usually left out. CVForge keeps it off unless you add one.', 'Write dates the same way everywhere, for example 03.2022 to present.'] },
        { h: 'Before you send it', list: ['Read it aloud once', 'Check the phone number digit by digit', 'Name the file cv-firstname-lastname.pdf', 'Read the text view: is anything missing or out of order?'] },
      ],
    },
    pl: {
      slug: 'jak-napisac-cv', name: 'Jak napisać CV', h1: 'Jak napisać CV',
      title: 'Jak napisać CV: układ i przykłady | CVForge',
      description: 'Jak napisać CV krok po kroku: co gdzie umieścić, jak pisać punkty z efektami, długość, zdjęcie i najczęstsze błędy.',
      intro: 'CV ma jedno zadanie: doprowadzić do rozmowy. Jest czytane szybko, więc kolejność i pierwsze słowa każdej linii znaczą więcej niż wygląd.',
      sections: [
        { h: 'Kolejność, która działa', p: ['Najpierw kim jesteś i o co się ubiegasz, potem dowody.'], list: ['Imię i nazwisko, stanowisko, telefon, e-mail, miejscowość', 'Podsumowanie w trzech lub czterech zdaniach', 'Doświadczenie, od najnowszego', 'Wykształcenie i certyfikaty', 'Umiejętności i języki'] },
        { h: 'Podsumowanie, które coś mówi', p: ['Nazwij swój zawód, staż, środowisko pracy i to, czego szukasz. Pomiń „pracowitość i umiejętność pracy w zespole”: pisze to każdy i nikt tego nie sprawdzi.'], quote: 'Sprzedawczyni z czteroletnim doświadczeniem w ruchliwych sklepach. Samodzielnie otwieram i zamykam, szkolę nowe osoby. Szukam pełnego etatu, pracuję w weekendy.' },
        { h: 'Punkty z efektami', p: ['Zacznij od czasownika, powiedz, co robiłeś, a potem ile lub jak często. Liczba, którą obronisz na rozmowie, jest warta więcej niż okrągła i efektowna.'], list: ['Słabo: Odpowiedzialność za dostawy', 'Lepiej: Realizowałem od 14 do 18 dostaw chłodniczych dziennie, 98% na czas'] },
        { h: 'Długość, zdjęcie i daty', p: ['Jedna strona wystarcza większości osób z mniej niż dziesięcioletnim stażem. Dwie są w porządku, gdy druga na to zasługuje.', 'Zdjęcie nie jest obowiązkowe: nie ma go na liście danych, których pracodawca może żądać z art. 22¹ Kodeksu pracy. W CVForge jest domyślnie wyłączone.', 'Daty zapisuj wszędzie tak samo, na przykład 03.2022 – obecnie.'] },
        { h: 'Zanim wyślesz', list: ['Przeczytaj całość raz na głos', 'Sprawdź numer telefonu cyfra po cyfrze', 'Nazwij plik cv-imie-nazwisko.pdf', 'Zajrzyj w widok tekstu: czy nic nie zginęło i nie zmieniło kolejności?'] },
      ],
      sources: [KP_PL],
    },
  },
  {
    id: 'ats', picture: 'plain',
    en: {
      slug: 'cv-for-ats', name: 'CV for ATS', h1: 'How to write a CV for ATS',
      title: 'ATS-friendly CV: what the software reads | CVForge',
      description: 'How applicant tracking systems read a CV, which layouts survive text extraction, how to use keywords honestly and how to check your file.',
      intro: 'An applicant tracking system, or ATS, stores applications and lets recruiters search them. Many turn your file into plain text first. If the text comes out wrong, the search does not find you.',
      sections: [
        { h: 'What survives', p: ['Plain text in one column, standard headings and dates next to the job they belong to come through most reliably.'], list: ['One column', 'Headings such as Work experience, Education, Skills', 'Contact details in the body, not in a picture', 'A PDF with selectable text, or DOCX when the form asks for it'] },
        { h: 'What gets lost or scrambled', list: ['Text inside images, including skill bars and icons', 'Two columns that are read straight across', 'Decorative symbols and emoji', 'A scanned or photographed CV'] },
        { h: 'Keywords without cheating', p: ['Use the advert’s own words for things you really did. If it says “stock replenishment” and you wrote “filling shelves”, use theirs.', 'Do not paste hidden words or a list of skills you do not have. A person reads the CV next, and the interview will ask.'] },
        { h: 'Check your own file', p: ['Open the PDF, select all, copy, and paste into a plain text editor. What you see is close to what a parser gets. The “As text” tab of the check in CVForge shows the same idea while you type, with faults marked.', 'Systems differ between employers, so no checker can promise a pass.'] },
      ],
    },
    pl: {
      slug: 'cv-pod-ats', name: 'CV pod ATS', h1: 'Jak napisać CV pod systemy ATS',
      title: 'CV pod ATS: co czyta system rekrutacyjny | CVForge',
      description: 'Jak systemy ATS czytają CV, które układy przetrwają odczyt tekstu, jak uczciwie używać słów kluczowych i jak sprawdzić swój plik.',
      intro: 'ATS, czyli system obsługi rekrutacji, przechowuje aplikacje i pozwala je przeszukiwać. Wiele z nich najpierw zamienia plik na zwykły tekst. Jeśli tekst wyjdzie źle, wyszukiwanie Cię nie znajdzie.',
      sections: [
        { h: 'Co przechodzi bez strat', p: ['Zwykły tekst w jednej kolumnie, standardowe nagłówki i daty przy stanowisku, którego dotyczą.'], list: ['Jedna kolumna', 'Nagłówki: Doświadczenie zawodowe, Wykształcenie, Umiejętności', 'Dane kontaktowe w treści, nie na obrazku', 'PDF z zaznaczalnym tekstem albo DOCX, gdy formularz o to prosi'] },
        { h: 'Co ginie lub się miesza', list: ['Tekst na obrazkach, w tym paski umiejętności i ikony', 'Dwie kolumny czytane w poprzek', 'Ozdobne symbole i emoji', 'CV zeskanowane lub sfotografowane'] },
        { h: 'Słowa kluczowe bez oszukiwania', p: ['Używaj słów z ogłoszenia dla rzeczy, które naprawdę robiłeś. Jeśli piszą „wykładanie towaru”, nie pisz „układanie na półkach”.', 'Nie wklejaj ukrytych słów ani umiejętności, których nie masz. Potem CV czyta człowiek, a na rozmowie o to zapyta.'] },
        { h: 'Sprawdź własny plik', p: ['Otwórz PDF, zaznacz wszystko, skopiuj i wklej do prostego edytora. To, co widzisz, jest bliskie temu, co dostaje parser. Zakładka „Jako tekst” w sprawdzaniu CVForge pokazuje to w trakcie pisania i zaznacza błędy.', 'Systemy różnią się u pracodawców, więc żaden test nie obieca przejścia.'] },
      ],
    },
  },
  {
    id: 'letter', picture: 'executive', open: '#letter',
    en: {
      slug: 'cover-letter', name: 'Cover letter', h1: 'How to write a cover letter',
      title: 'How to write a cover letter, with a pattern | CVForge',
      description: 'A cover letter in four short paragraphs: why this job, what you bring with one proof, and a clear close. With a pattern to fill in.',
      intro: 'A cover letter is not your CV in sentences. It answers one question: why you, for this job, now.',
      sections: [
        { h: 'Four short paragraphs', list: ['Which role, and why this employer in particular', 'The strongest thing you bring, with one concrete proof', 'A second point that matches the advert', 'When you can start and that you would like to talk'] },
        { h: 'A pattern to fill in', quote: 'I am applying for the [role] at [company]. I noticed [something specific about them].\n\nIn my current role I [did what], which [result].\n\nYou ask for [requirement from the advert]. I have [your evidence].\n\nI can start [when] and would be glad to talk.' },
        { h: 'Keep it honest and short', p: ['Under 300 words is plenty. Use the person’s name when the advert gives it. Replace every blank before sending: the text view marks any that remain in your CV, and you should read the letter once more yourself.'] },
      ],
    },
    pl: {
      slug: 'list-motywacyjny', name: 'List motywacyjny', h1: 'Jak napisać list motywacyjny',
      title: 'List motywacyjny: jak napisać, ze wzorem | CVForge',
      description: 'List motywacyjny w czterech krótkich akapitach: dlaczego ta praca, co wnosisz z jednym dowodem i jasne zakończenie. Ze wzorem do wypełnienia.',
      intro: 'List motywacyjny to nie CV przepisane zdaniami. Odpowiada na jedno pytanie: dlaczego Ty, do tej pracy, teraz.',
      sections: [
        { h: 'Cztery krótkie akapity', list: ['O które stanowisko chodzi i dlaczego ten pracodawca', 'Najmocniejsza rzecz, którą wnosisz, z jednym konkretnym dowodem', 'Drugi argument pasujący do ogłoszenia', 'Kiedy możesz zacząć i że chętnie porozmawiasz'] },
        { h: 'Wzór do wypełnienia', quote: 'Ubiegam się o stanowisko [nazwa] w firmie [nazwa firmy]. Zwróciło moją uwagę [coś konkretnego o firmie].\n\nW obecnej pracy [co zrobiłeś], dzięki czemu [efekt].\n\nPiszą Państwo o [wymaganie z ogłoszenia]. Mam [Twój dowód].\n\nMogę zacząć [kiedy] i chętnie porozmawiam.' },
        { h: 'Krótko i uczciwie', p: ['Mniej niż 300 słów w zupełności wystarczy. Jeśli ogłoszenie podaje nazwisko, użyj go. Przed wysłaniem uzupełnij każdą lukę i przeczytaj list jeszcze raz.'] },
      ],
    },
  },
  {
    id: 'clause',
    en: {
      slug: 'cv-consent-clause-poland', name: 'CV consent clause (Poland)', h1: 'CV consent clause for job applications in Poland',
      title: 'CV consent clause for Poland (GDPR) | CVForge',
      description: 'What the consent line on a Polish CV is based on, when consent is relevant, and example wording with the legal sources named.',
      intro: 'Many Polish adverts ask for a consent line at the bottom of a CV. The law does not prescribe its exact wording. The examples below are our wording, built on the provisions listed under Sources.',
      sections: [
        { h: 'What the provisions say', list: ['GDPR art. 4(11) defines consent as a freely given, specific, informed and unambiguous indication of wishes.', 'GDPR art. 6(1) lists the grounds for processing; consent is point (a).', 'GDPR art. 7(3): consent can be withdrawn at any time.', 'Labour Code art. 22¹ §1 lists the data an employer requests from a candidate: name, date of birth, contact details and, where needed for the work, education, qualifications and employment history.', 'Art. 22¹a covers consent for other data. Refusing or withdrawing it must not be a reason for refusing employment (§ 2).', 'Art. 22¹b: special categories of data, such as health, only when the candidate passes them on their own initiative.'] },
        { h: 'Example: this recruitment', quote: CLAUSE_PL_TEXT() },
        { h: 'Example: future recruitments too', quote: 'Wyrażam zgodę na przetwarzanie moich danych osobowych zawartych w CV w celu prowadzenia obecnej oraz przyszłych rekrutacji przez [nazwa pracodawcy], zgodnie z art. 6 ust. 1 lit. a rozporządzenia (UE) 2016/679 (RODO).' },
        { h: 'How to use it', p: ['If the advert gives its own wording, copy that exactly. Name the employer when you can. This page is not legal advice.'] },
      ],
      sources: [EURLEX_EN, KP_EN],
    },
    pl: {
      slug: 'klauzula-do-cv', name: 'Klauzula do CV', h1: 'Klauzula do CV (RODO): wzór do skopiowania',
      title: 'Klauzula do CV (RODO): aktualny wzór | CVForge',
      description: 'Klauzula o przetwarzaniu danych do CV: wzór dla jednej i przyszłych rekrutacji, na jakich przepisach się opiera i kiedy ma znaczenie.',
      intro: 'Wiele ogłoszeń prosi o klauzulę na dole CV. Przepisy nie narzucają jej dokładnego brzmienia. Poniższe wzory to nasze sformułowania oparte na przepisach wymienionych w źródłach.',
      sections: [
        { h: 'Wzór na tę rekrutację', quote: CLAUSE_PL_TEXT() },
        { h: 'Wzór także na przyszłe rekrutacje', quote: 'Wyrażam zgodę na przetwarzanie moich danych osobowych zawartych w CV w celu prowadzenia obecnej oraz przyszłych rekrutacji przez [nazwa pracodawcy], zgodnie z art. 6 ust. 1 lit. a rozporządzenia (UE) 2016/679 (RODO).' },
        { h: 'Co mówią przepisy', list: ['Art. 4 pkt 11 RODO: zgoda to dobrowolne, konkretne, świadome i jednoznaczne okazanie woli.', 'Art. 6 ust. 1 RODO wymienia podstawy przetwarzania; zgoda to lit. a.', 'Art. 7 ust. 3 RODO: zgodę można w każdej chwili wycofać.', 'Art. 22¹ § 1 Kodeksu pracy wymienia dane, których pracodawca żąda od kandydata: imię (imiona) i nazwisko, data urodzenia, dane kontaktowe oraz, gdy to niezbędne do pracy, wykształcenie, kwalifikacje zawodowe i przebieg zatrudnienia.', 'Art. 22¹a Kodeksu pracy dotyczy zgody na inne dane. Jej brak lub wycofanie nie może być przyczyną odmowy zatrudnienia (§ 2).', 'Art. 22¹b Kodeksu pracy: szczególne kategorie danych, na przykład o zdrowiu, tylko z inicjatywy osoby ubiegającej się o pracę.'] },
        { h: 'Jak z niej korzystać', p: ['Jeśli ogłoszenie podaje własną treść klauzuli, skopiuj ją dokładnie. Gdy znasz nazwę pracodawcy, wpisz ją. Ta strona nie jest poradą prawną.'] },
      ],
      sources: [EURLEX_PL, KP_PL],
    },
  },
];

function CLAUSE_PL_TEXT() {
  return 'Wyrażam zgodę na przetwarzanie moich danych osobowych zawartych w CV przez [nazwa pracodawcy] w celu prowadzenia rekrutacji na stanowisko [nazwa stanowiska], zgodnie z art. 6 ust. 1 lit. a rozporządzenia (UE) 2016/679 (RODO).';
}

const extended = (g: Guide, lang: Locale): GuideText => {
  const more = GUIDE_EXTRA[g.id]?.[lang];
  return more ? { ...g[lang], sections: [...g[lang].sections, ...more.sections], faq: more.faq } : g[lang];
};
export const GUIDES: Guide[] = [...BASE.map((g) => ({ ...g, en: extended(g, 'en'), pl: extended(g, 'pl') })), ...MORE_GUIDES];

export const findGuide = (lang: Locale, slug: string) => GUIDES.find((g) => g[lang].slug === slug);
