/* Further sections and questions of the four basic guides, kept apart so that each file stays easy to read. */
import type { Locale } from '@/lib/model';
import type { GuideText } from './guides';

type Extra = Required<Pick<GuideText, 'sections' | 'faq'>>;

export const GUIDE_EXTRA: Record<string, Record<Locale, Extra>> = {
  write: {
    en: {
      sections: [
        { h: 'Match it to the advert in ten minutes', p: ['You do not need a new CV for every advert. Keep a full version and prepare a shorter copy from it.'], list: ['Mark the three requirements that come first or are repeated in the advert', 'Move the points that prove them to the top of each job', 'Use the job title from the advert under your name if it is true for you', 'Hide what has nothing to do with this post; it stays in the full version'] },
        { h: 'Lines before and after', table: [['Before', 'After'], ['Helped customers in the shop', 'Served about 120 customers a day at two tills'], ['Responsible for reports', 'Prepared a weekly sales report for six branches'], ['Took part in a project', 'Tested a new booking system with 30 users and reported 40 faults'], ['Good organisation', 'Planned shifts for 14 people, three weeks ahead']] },
        { h: 'Mistakes that cost the most', list: ['An old phone number or an e-mail address you do not read', 'Dates that contradict LinkedIn or your references', 'The same six adjectives as in every other CV', 'A file called “cv_final_new2”', 'A document number, marital status or full address, which nobody needs at this stage'] },
      ],
      faq: [['How far back should work history go?', 'Usually ten to fifteen years. Older jobs can be one line each, unless one of them is the best proof for the post you want.'], ['Do I write “references available on request”?', 'It takes a line and changes little. Leave it out unless the trade expects it, as in private homes or care.'], ['Should a CV be written in the first person?', 'Without “I”: start with the verb, for example “Trained five new employees”. The reader knows who the CV is about.']],
    },
    pl: {
      sections: [
        { h: 'Dopasuj je do ogłoszenia w dziesięć minut', p: ['Nie potrzebujesz nowego CV do każdego ogłoszenia. Trzymaj wersję pełną i rób z niej krótsze kopie.'], list: ['Zaznacz trzy wymagania, które stoją pierwsze lub powtarzają się w ogłoszeniu', 'Punkty, które je potwierdzają, przesuń na początek każdej pracy', 'Pod nazwiskiem wpisz nazwę stanowiska z ogłoszenia, jeśli jest o Tobie prawdą', 'Ukryj to, co nie ma związku z ofertą; w wersji pełnej zostanie'] },
        { h: 'Zdania przed i po', table: [['Przed', 'Po'], ['Pomoc klientom w sklepie', 'Obsługuję około 120 klientów dziennie na dwóch kasach'], ['Odpowiedzialność za raporty', 'Przygotowuję cotygodniowy raport sprzedaży sześciu oddziałów'], ['Udział w projekcie', 'Testuję nowy system rezerwacji z 30 osobami, zgłaszam 40 błędów'], ['Dobra organizacja', 'Układam grafik 14 osób na trzy tygodnie naprzód']] },
        { h: 'Błędy, które kosztują najwięcej', list: ['Stary numer telefonu albo skrzynka, której nie czytasz', 'Daty inne niż na LinkedInie lub w świadectwach pracy', 'Te same sześć przymiotników co w każdym CV', 'Plik o nazwie „cv_ostateczne_nowe2”', 'PESEL, stan cywilny lub pełny adres, których na tym etapie nikt nie potrzebuje'] },
      ],
      faq: [['Ile lat wstecz opisywać pracę?', 'Zwykle dziesięć do piętnastu. Starsze stanowiska mogą mieć po jednej linii, chyba że któreś najlepiej potwierdza, że pasujesz do oferty.'], ['Czy pisać „referencje na życzenie”?', 'Zajmuje linię i niewiele zmienia. Zostaw to tam, gdzie jest przyjęte, np. przy pracy w prywatnych domach lub w opiece.'], ['CV pisać w pierwszej osobie?', 'Tak, ale bez „ja”: zacznij od czasownika, np. „Szkolę nowych pracowników”. Trzymaj się jednej formy w całym dokumencie.']],
    },
  },
  ats: {
    en: {
      sections: [
        { h: 'PDF or DOCX', table: [['File', 'When it is good', 'What to watch'], ['PDF', 'Almost always; looks the same everywhere', 'The text must be selectable, not a picture of a page'], ['DOCX', 'When the form or the agency asks for it', 'Text boxes and tables may come out in another order'], ['Photo or scan', 'Never for a form', 'There is no text in it to search']] },
        { h: 'How the form itself works', p: ['Many forms read your file and fill in the fields for you. Correct them by hand before sending: the recruiter often searches the fields, not the file.', 'Questions such as “Do you hold a category C licence?” may be used as a filter. Answer them truthfully and make sure the CV says the same.'] },
        { h: 'Names of sections that are understood', list: ['Work experience, not “My journey”', 'Education, not “Where I learned”', 'Skills, not “My toolbox”', 'Certificates, languages, interests: one plain word is enough'] },
      ],
      faq: [['Is there an ATS score I should reach?', 'No common scale exists. A percentage shown by a website is that website’s own invention. That is why CVForge lists rules met and leaves out one overall score.'], ['Does a photo or a colour spoil the reading?', 'A photo is skipped by the text reader and colour does not matter. What spoils it is text placed inside a picture and columns read across.'], ['Should I repeat keywords?', 'Once in the skills and once in a job where you used them is enough. A word standing next to its proof works for both the search and the person.']],
    },
    pl: {
      sections: [
        { h: 'PDF czy DOCX', table: [['Plik', 'Kiedy jest dobry', 'Na co uważać'], ['PDF', 'Prawie zawsze, wszędzie wygląda tak samo', 'Tekst musi dać się zaznaczyć, strona nie może być obrazem'], ['DOCX', 'Gdy prosi o niego formularz lub agencja', 'Pola tekstowe i tabele mogą wyjść w innej kolejności'], ['Zdjęcie lub skan', 'Do formularza nigdy', 'Nie ma w nim tekstu do przeszukania']] },
        { h: 'Jak działa sam formularz', p: ['Wiele formularzy czyta plik i samo wypełnia pola. Popraw je ręcznie przed wysłaniem, bo rekruter często przeszukuje pola, a nie plik.', 'Pytania typu „Czy masz prawo jazdy kat. C?” mogą działać jak filtr. Odpowiadaj zgodnie z prawdą i zadbaj, by CV mówiło to samo.'] },
        { h: 'Nazwy sekcji, które są rozumiane', list: ['Doświadczenie zawodowe, a nie „Moja droga”', 'Wykształcenie, a nie „Gdzie się uczyłem”', 'Umiejętności, a nie „Mój warsztat”', 'Certyfikaty, języki, zainteresowania: wystarczy jedno zwykłe słowo'] },
      ],
      faq: [['Czy jest wynik ATS, który trzeba osiągnąć?', 'Nie ma wspólnej skali. Procent pokazany przez jakąś stronę to jej własny pomysł. Dlatego CVForge wypisuje spełnione reguły i nie podaje jednej oceny.'], ['Czy zdjęcie i kolor psują odczyt?', 'Zdjęcie jest pomijane, a kolor nie ma znaczenia. Szkodzi tekst umieszczony na obrazku i kolumny czytane w poprzek.'], ['Czy powtarzać słowa kluczowe?', 'Wystarczy raz w umiejętnościach i raz przy pracy, w której ich używasz. Słowo obok dowodu działa i na wyszukiwarkę, i na człowieka.']],
    },
  },
  letter: {
    en: {
      sections: [
        { h: 'When a letter helps', p: ['Send one when the advert asks for it, when you change trade, when there is a gap to explain, or when you write to a company without an open post. If the form has no place for it, a few sentences in the e-mail do the same work.'] },
        { h: 'First sentences that work', table: [['Instead of', 'Write'], ['I am writing to apply for the position', 'For three years I have planned routes for 24 vehicles, and your advert asks for exactly that'], ['Your company is a market leader', 'I have bought in your shop in Leeds since it opened and know the range from the other side of the counter'], ['I am looking for new challenges', 'I want to move from the phone line to training, which I already do for new colleagues']] },
        { h: 'Before you send it', list: ['The name of the company and the post are right in every place', 'Nothing in square brackets is left', 'It fits on one page and does not repeat the CV line by line', 'The heading, font and colour match the CV'] },
      ],
      faq: [['How long should a cover letter be?', 'Between 150 and 300 words, on one page. If it is longer, the second paragraph usually repeats the CV.'], ['Whom do I address it to?', 'The person named in the advert. If there is none, “Dear hiring manager” is enough; do not guess a name.'], ['Do I write about salary?', 'Only when the advert asks. Give a range and the kind of contract it refers to.']],
    },
    pl: {
      sections: [
        { h: 'Kiedy list pomaga', p: ['Wyślij go, gdy prosi o niego ogłoszenie, gdy zmieniasz zawód, gdy trzeba wyjaśnić przerwę albo gdy piszesz do firmy bez otwartej rekrutacji. Jeśli formularz nie ma na niego miejsca, to samo zrobi kilka zdań w mailu.'] },
        { h: 'Pierwsze zdania, które działają', table: [['Zamiast', 'Napisz'], ['Zwracam się z uprzejmą prośbą o przyjęcie mnie do pracy', 'Od trzech lat planuję trasy 24 pojazdów i dokładnie o tym jest Państwa ogłoszenie'], ['Państwa firma jest liderem rynku', 'Kupuję w Państwa sklepie w Rzeszowie od otwarcia i znam ofertę z drugiej strony lady'], ['Szukam nowych wyzwań', 'Chcę przejść ze słuchawki do szkoleń, które już prowadzę dla nowych osób']] },
        { h: 'Zanim wyślesz', list: ['Nazwa firmy i stanowiska zgadza się w każdym miejscu', 'Nie został żaden nawias kwadratowy', 'List mieści się na stronie i nie powtarza CV linia po linii', 'Nagłówek, krój i kolor są takie jak w CV'] },
      ],
      faq: [['Jak długi ma być list motywacyjny?', 'Od 150 do 300 słów, na jednej stronie. Jeśli jest dłuższy, drugi akapit zwykle powtarza CV.'], ['Do kogo go zaadresować?', 'Do osoby wymienionej w ogłoszeniu. Gdy jej nie ma, wystarczy „Szanowni Państwo”; nie zgaduj nazwiska.'], ['Czy pisać o wynagrodzeniu?', 'Tylko gdy prosi o to ogłoszenie. Podaj przedział i rodzaj umowy, której dotyczy, brutto lub netto.']],
    },
  },
  clause: {
    en: {
      sections: [{ h: 'Where to put it', p: ['At the very bottom of the last page, in small but readable type, 7 points or more. In CVForge it has its own field and stays in the text of the PDF and DOCX, so it can also be copied from them.', 'If the form has a separate consent box, tick it there. The line in the CV does no harm, yet it is not needed twice.'] }],
      faq: [['Will my CV be rejected without the clause?', 'For the data listed in the Labour Code the employer has a legal ground other than your consent. Some employers still ask for the line, so when the advert mentions it, add it.'], ['Do I need it outside Poland?', 'No. It is a Polish habit. British, Irish or German employers do not expect it, and English CVs in CVForge start without one.'], ['How do I withdraw consent for future recruitment?', 'Write to the employer or the address given in their privacy notice. One sentence is enough and you do not have to give a reason.']],
    },
    pl: {
      sections: [{ h: 'Gdzie ją umieścić', p: ['Na samym dole ostatniej strony, drobnym, ale czytelnym pismem, co najmniej 7 punktów. W CVForge ma własne pole i zostaje w tekście PDF i DOCX, więc da się ją też z nich skopiować.', 'Jeśli formularz ma osobne pole zgody, zaznacz je tam. Linia w CV nie zaszkodzi, ale drugi raz nie jest potrzebna.'] }],
      faq: [['Czy bez klauzuli CV zostanie odrzucone?', 'Dla danych wymienionych w Kodeksie pracy pracodawca ma inną podstawę niż Twoja zgoda. Część firm nadal prosi o klauzulę, więc gdy wspomina o niej ogłoszenie, dodaj ją.'], ['Czy klauzula jest potrzebna za granicą?', 'Nie, to polski zwyczaj. Pracodawcy w Wielkiej Brytanii, Irlandii czy Niemczech jej nie oczekują, a angielskie CV w CVForge zaczyna się bez niej.'], ['Jak wycofać zgodę na przyszłe rekrutacje?', 'Napisz do pracodawcy lub na adres z jego informacji o prywatności. Wystarczy jedno zdanie, bez podawania powodu.']],
    },
  },
};
