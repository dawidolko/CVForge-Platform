/* The made-up person shown in templates and in a new editor, one per language, with a CC0 photograph (public/portraits/CREDITS.txt). */
import type { Locale, Resume } from '@/lib/model';
import { emptyContact, emptyEntry, emptyPhoto, emptyResume, makeSection } from '@/lib/model';
import { CLAUSE } from './person';

const points = (...l: string[]) => l.join('\n');
export function sampleResume(lang: Locale, photo = `/portraits/${lang === 'pl' ? 'a' : 'b'}.jpg`): Resume {
  const pl = lang === 'pl';
  return {
    clause: CLAUSE[lang], photo: { ...emptyPhoto(), src: photo, original: photo },
    contact: pl ? { ...emptyContact(), fullName: 'Alicja Wrzosek', jobTitle: 'Koordynatorka logistyki', email: 'alicja.wrzosek@example.com', phone: '+48 600 000 114', location: 'Rzeszów', linkedin: 'linkedin.com/in/alicja-wrzosek-przyklad' }
      : { ...emptyContact(), fullName: 'Thomas Hartwell', jobTitle: 'Logistics coordinator', email: 'thomas.hartwell@example.com', phone: '+44 7700 900114', location: 'Leeds', linkedin: 'linkedin.com/in/thomas-hartwell-example' },
    sections: [
      makeSection('summary', { id: 'sum', text: pl ? 'Koordynatorka logistyki z siedmioletnim stażem w dystrybucji spożywczej. Planuję trasy dla 24 pojazdów i prowadzę sześcioosobowy zespół dyspozytorów. Szukam stanowiska, na którym połączę planowanie transportu z rozwojem systemu WMS.'
        : 'Logistics coordinator with seven years in food distribution. I plan routes for 24 vehicles and lead a team of six dispatchers. Looking for a role that joins transport planning with the development of a WMS.' }),
      makeSection('experience', { id: 'exp', entries: pl ? [
        emptyEntry({ id: 'x0', title: 'Koordynatorka logistyki', org: 'Zielony Spichlerz sp. z o.o.', city: 'Rzeszów', from: '04.2021', current: true, text: points('Planuję codzienne trasy 24 pojazdów do 180 sklepów w trzech województwach', 'Skróciłam średni czas załadunku z 52 do 38 minut dzięki nowemu podziałowi ramp', 'Wdrożyłam awizację dostaw, po której liczba reklamacji spadła o 31%') }),
        emptyEntry({ id: 'x1', title: 'Spedytorka', org: 'Trakt Wschodni S.A.', city: 'Przemyśl', from: '09.2018', to: '03.2021', text: points('Obsługiwałam 40 zleceń krajowych i zagranicznych tygodniowo', 'Negocjowałam stawki z 15 przewoźnikami, obniżając koszt kilometra o 6%') }),
      ] : [
        emptyEntry({ id: 'x0', title: 'Logistics coordinator', org: 'Green Granary Foods Ltd', city: 'Leeds', from: '04.2021', current: true, text: points('Plan daily routes of 24 vehicles to 180 shops across the north of England', 'Cut average loading time from 52 to 38 minutes with a new plan of the docks', 'Introduced delivery slots, after which complaints fell by 31%') }),
        emptyEntry({ id: 'x1', title: 'Freight forwarder', org: 'Eastway Haulage', city: 'Hull', from: '09.2018', to: '03.2021', text: points('Handled 40 domestic and export orders a week', 'Negotiated rates with 15 carriers, reducing cost per mile by 6%') }),
      ] }),
      makeSection('education', { id: 'edu', entries: [pl ? emptyEntry({ id: 'e0', title: 'Logistyka, studia magisterskie', org: 'Politechnika Rzeszowska', from: '2013', to: '2018' }) : emptyEntry({ id: 'e0', title: 'BSc Supply Chain Management', org: 'University of Hull', from: '2014', to: '2018' })] }),
      makeSection('skills', { id: 'ski', entries: (pl ? ['Planowanie tras', 'SAP EWM', 'Excel: tabele przestawne', 'Incoterms 2020', 'Zarządzanie zespołem', 'Reklamacje'] : ['Route planning', 'SAP EWM', 'Excel pivot tables', 'Incoterms 2020', 'Team leadership', 'Claims handling']).map((title, i) => emptyEntry({ id: `s${i}`, title, level: [5, 4, 5, 4, 4, 3][i] })) }),
      makeSection('languages', { id: 'lan', entries: pl ? [emptyEntry({ id: 'l0', title: 'Angielski', level: 5 }), emptyEntry({ id: 'l1', title: 'Niemiecki', level: 3 })] : [emptyEntry({ id: 'l0', title: 'English', level: 7 }), emptyEntry({ id: 'l1', title: 'German', level: 4 })] }),
      makeSection('certificates', { id: 'cer', entries: [pl ? emptyEntry({ id: 'c0', title: 'Certyfikat kompetencji zawodowych', org: 'Transport drogowy rzeczy', to: '2020' }) : emptyEntry({ id: 'c0', title: 'Transport Manager CPC', org: 'Road haulage', to: '2020' })] }),
    ],
  };
}
function blank(lang: Locale): Resume {
  const base = emptyResume();
  return { ...base, clause: CLAUSE[lang], sections: base.sections.map((s) => (s.kind === 'skills' || s.kind === 'languages' ? { ...s, entries: [emptyEntry()] } : s)) };
}
export const SAMPLE = { blank };
