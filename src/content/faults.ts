/* Words for each fault the robot view can mark. */
import type { Locale } from '@/lib/model';
import type { Fault } from '@/lib/robot';

export const FAULT_TEXT: Record<Locale, Record<Fault, string>> = {
  en: {
    noName: 'No name. Nothing can be filed under you.', noTitle: 'No job title to match against the vacancy.',
    noEmail: 'No e-mail address.', badEmail: 'This does not look like an e-mail address.', noPhone: 'No phone number.',
    noDates: 'No start date, so length of experience cannot be counted.', noVerb: 'Does not open with an action verb.',
    symbols: 'Symbols like these often turn into garbage.', placeholder: 'A [blank] is still to be filled in.',
    columns: 'Two columns: some parsers read across and mix them.', photo: 'The photo is invisible to a parser.',
    levels: 'Skill level bars are pictures; only the names are read.', decor: 'The timeline is decoration; a few parsers stumble on it.',
    emptyOrg: 'No employer named.',
  },
  pl: {
    noName: 'Brak imienia i nazwiska. Nie ma pod czym zapisać CV.', noTitle: 'Brak stanowiska do porównania z ofertą.',
    noEmail: 'Brak adresu e-mail.', badEmail: 'To nie wygląda na adres e-mail.', noPhone: 'Brak numeru telefonu.',
    noDates: 'Brak daty rozpoczęcia, więc stażu nie da się policzyć.', noVerb: 'Nie zaczyna się od czasownika.',
    symbols: 'Takie znaki często zamieniają się w krzaki.', placeholder: 'Luka w [nawiasie] czeka na uzupełnienie.',
    columns: 'Dwie kolumny: część parserów czyta w poprzek i je miesza.', photo: 'Parser nie widzi zdjęcia.',
    levels: 'Paski poziomów to obrazek; czytane są tylko nazwy.', decor: 'Oś czasu to ozdoba; nieliczne parsery się na niej potykają.',
    emptyOrg: 'Nie podano pracodawcy.',
  },
};
