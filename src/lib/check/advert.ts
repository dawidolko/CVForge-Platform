/* Fit to a job advert: what it asks for, whether it is a must, and where the CV proves it. Works on word stems in Polish and English. */
import type { Locale, Resume } from '../model';
import { plain, visibleSections } from '../model';

export type Need = { text: string; must: boolean; status: 'proven' | 'partly' | 'missing'; found: string[]; missing: string[]; proof: { path: string; text: string }[] };

const STOP = new Set(`the and for with you our are will that this have from your work working team they who not but all can has been job role strong knowledge nice plus least more also other such well including within across what when where which would should must may into over than then years year experience experienced ability able good very excellent skills skill understanding required requirements minimum least proven demonstrated track record similar
oraz lub dla nie jest się przez jako jak tym praca pracy pracę nasz nasze naszej twoje masz umiesz mile widziane mile widziana widziany umiejętność umiejętności umiejętnością znajomość znajomości doświadczenie doświadczenia doświadczeniem lat lata rok roku przy pod nad aby być czy też które który która jeśli osoby osoba bardzo dobra dobry dobrej dobrą nami ich minimum min najmniej podobnym podobnym stanowisku stanowisko zakresie poziomie poziom poziomu gotowość chęć praktyczna praktyczną podstawowa podstawy biegła wymagane wymagania atutem będzie dodatkowym posiadanie język języka językiem języków language languages fluent komunikatywna of in to on at is be an as or we us it by do if up no a i w z o u na do po ze za od co`.split(/\s+/));
/** Words that mean the same in an advert and in a CV. */
const SAME = [
  ['excel', 'arkusz', 'spreadsheet'], ['office', 'word', 'pakiet office'], ['sprzedaż', 'sales', 'handel', 'handlowy', 'sprzedawca'], ['klient', 'customer', 'client', 'obsługa klienta'], ['zespół', 'team', 'kierowanie', 'leadership', 'zarządzanie'], ['magazyn', 'warehouse', 'logistyka', 'logistics'],
  ['faktura', 'invoice', 'invoicing', 'fakturowanie'], ['księgowość', 'accounting', 'księgowy', 'accountant', 'bookkeeping'], ['angielski', 'english'], ['niemiecki', 'german'], ['polski', 'polish'], ['prawo jazdy', 'kat', 'driving licence', "driver's license", 'kategoria'], ['js', 'javascript'], ['ts', 'typescript'], ['react', 'reactjs', 'react.js'],
  ['node', 'nodejs', 'node.js'], ['postgres', 'postgresql', 'sql'], ['raport', 'raportowanie', 'report', 'reporting'], ['kasa', 'kasowanie', 'till', 'cash', 'kasjer'], ['dostawa', 'delivery', 'deliveries'], ['projekt', 'project'], ['szkolenie', 'training', 'trained', 'szkolić'], ['pacjent', 'patient'], ['nauczanie', 'teaching', 'teacher', 'nauczyciel'], ['rekrutacja', 'recruitment', 'hiring'], ['budżet', 'budget'], ['kampania', 'campaign'], ['social', 'media społecznościowe', 'facebook', 'instagram'], ['wózek', 'forklift', 'udt'], ['haccp', 'sanepid', 'food safety'],
];
/** A light stemmer: enough to match "faktur", "fakturami" and "invoices", never shown to anyone. */
export function stem(word: string): string {
  const w = word.toLowerCase().replace(/[.,;:!?()"'„”]/g, '');
  if (w.length < 5 || /\d|[+#]/.test(w)) return w;
  const cut = w.replace(/(owaniem|owaniu|owanie|owania|owałem|owałam|ywanie|ywania|aniami|eniami|ościami|ościach|ności|ością|ość|ości|eniem|aniem|enie|anie|ania|enia|aniu|eniu|iłem|iłam|ałem|ałam|ami|ach|owie|owej|owym|owych|owa|owy|owe|iem|ego|emu|ymi|imi|ych|ich|ing|tion|tions|ment|ments|ers|ies|ed|es|er|ów|om|em|ie|ia|ią|ię|ej|ym|im|ek|ki|ka|kę|ką|a|e|i|o|u|y|ę|ą|s)$/, '');
  return cut.length >= 3 ? cut : w;
}
const words = (text: string) => (text.toLowerCase().match(/[\p{L}\d][\p{L}\d.+#/-]*[\p{L}\d+#]|\p{L}/gu) ?? []);
const matches = (term: string, have: string[], raw: string): boolean => {
  const s = stem(term);
  if (have.some((h) => h === s || (s.length > 4 && h.length > 4 && (h.startsWith(s) || s.startsWith(h))))) return true;
  return SAME.some((g) => g.some((x) => stem(x) === s || x === term) && g.some((x) => (x.includes(' ') || x.includes('.') ? raw.includes(x) : have.includes(stem(x)))));
};

export function readAdvert(text: string): { text: string; must: boolean }[] {
  const NICE = /mile widzian|nice to have|dodatkow\p{L}* (?:atut|plus)|atutem|będzie plusem|preferred|desirable|bonus|a plus/iu;
  const MUST = /wymagani|oczekujemy|czego szukamy|szukamy osoby|requirements|you have|must have|we expect|what you bring|qualifications|your profile|twój profil/i;
  const SKIP = /oferujemy|we offer|benefit|co zyskasz|what you get|zapewniamy|obowiązk|responsibilit|zadania|what you.ll do|zakres|o nas|about us|about the company|klauzul|aplikuj|apply/i;
  let mode: 'must' | 'nice' | 'skip' | 'unknown' = 'unknown';
  const out: { text: string; must: boolean; sure: boolean }[] = [];
  for (const row of text.split(/\n|(?<=[.;])\s+(?=\p{Lu})/u)) {
    const line = row.replace(/^\s*(?:[-•*·▪✓●]|\d+[.)])\s*/, '').trim();
    if (!line) continue;
    const heading = line.length < 60 && (/:$/.test(line) || line.split(/\s+/).length <= 5) && (NICE.test(line) || MUST.test(line) || SKIP.test(line));
    if (heading) { mode = NICE.test(line) ? 'nice' : MUST.test(line) ? 'must' : 'skip'; continue; }
    if (mode === 'skip' || line.length > 260) continue;
    const terms = words(line).filter((w) => !STOP.has(w) && (w.length > 2 || /[+#\d]/.test(w)));
    if (!terms.length) continue;
    out.push({ text: line.replace(/[;.]$/, ''), must: mode !== 'nice' && !NICE.test(line), sure: mode !== 'unknown' });
  }
  // With headings present, loose lines above them are the introduction, not requirements.
  return (out.some((o) => o.sure) ? out.filter((o) => o.sure) : out).slice(0, 30).map(({ text: t, must }) => ({ text: t, must }));
}

export function matchAdvert(resume: Resume, advert: string, lang: Locale): Need[] {
  void lang;
  const spots: { path: string; text: string }[] = [{ path: 'c:jobTitle', text: resume.contact.jobTitle }, ...visibleSections(resume).flatMap((s) => [
    ...s.text.split('\n').map((text, i) => ({ path: s.kind === 'list' ? `b:${s.id}:${i}` : `s:${s.id}:text`, text })),
    ...s.entries.filter((e) => !e.hidden).flatMap((e) => [{ path: `e:${e.id}:title`, text: `${e.title} ${e.level ? ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2', ''][e.level] : ''}` }, { path: `e:${e.id}:org`, text: e.org }, ...e.text.split('\n').map((text, i) => ({ path: `b:${e.id}:${i}`, text }))]),
  ])].filter((x) => x.text.trim()).map((x) => ({ path: x.path, text: plain(x.text).trim() }));
  const indexed = spots.map((s) => ({ ...s, raw: s.text.toLowerCase(), stems: words(s.text).map(stem) }));
  return readAdvert(advert).map((need): Need => {
    const terms = [...new Set(words(need.text).filter((w) => !STOP.has(w) && (w.length > 2 || /[+#\d]/.test(w))))].filter((w) => !/^\d+$/.test(w));
    const proof = new Map<string, string>();
    const found = terms.filter((term) => { const hits = indexed.filter((s) => matches(term, s.stems, s.raw)); hits.slice(0, 2).forEach((h) => proof.set(h.path, h.text)); return hits.length > 0; });
    const share = terms.length ? found.length / terms.length : 0;
    return { ...need, status: share >= 0.6 ? 'proven' : share > 0.2 ? 'partly' : 'missing', found, missing: terms.filter((x) => !found.includes(x)), proof: [...proof].slice(0, 3).map(([path, text]) => ({ path, text })) };
  });
}
