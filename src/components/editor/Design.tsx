'use client';
/*
 * Right panel: the design of the document and the properties of what is selected on the sheet.
 * Template thumbnails show the person's own data, or the sample while the sheet is still nearly empty.
 * The dialog gives the focus back first; then the words chosen before it opened become the link.
 */
import { useMemo, useRef, useState } from 'react';
import type { FontId, Resume, Settings } from '@/lib/model';
import { BULLETED, BULLETS, DATES, FONT_IDS, FONTS, HEADINGS, inSide, PAPERS, SHAPE, TAG_LOOKS, visibleSections } from '@/lib/model';
import { findEntry, hide, mapEntry, mapSection, toggleList } from '@/lib/ops';
import { GROUP_NAMES, GROUPS, isSafe, infoOf, TEMPLATES, templateSettings, type Group } from '@/lib/templates';
import { sampleResume } from '@/content/sample';
import { Sheet } from '../cv/Sheet';
import { Icon } from '../ui/icons';
import { Button, Dialog, Field, IconButton, Segmented, Select, Slider, Swatches, Switch } from '../ui/kit';
import { EntryForm } from './Content';
import { targetName } from './Canvas';
import { useEditor } from './context';

export const ACCENTS: [string, string, string][] = [['#1b1f26', 'Ink', 'Atrament'], ['#1f3a5f', 'Navy', 'Granat'], ['#0b5c7a', 'Petrol', 'Petrol'], ['#0e6b54', 'Green', 'Zieleń'], ['#4c5a2a', 'Olive', 'Oliwka'], ['#7a5a18', 'Ochre', 'Ochra'], ['#a13d1c', 'Brick', 'Cegła'], ['#b02a1e', 'Red', 'Czerwień'], ['#7a2048', 'Wine', 'Wino'], ['#5a4038', 'Umber', 'Umbra'], ['#24507a', 'Blue', 'Niebieski'], ['#0a6b6b', 'Teal', 'Morski'], ['#5b3f8c', 'Violet', 'Fiolet'], ['#8a1c5a', 'Magenta', 'Magenta'], ['#b3500f', 'Orange', 'Pomarańcz'], ['#55606e', 'Slate', 'Łupek']];
const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const TYPE_SETS: { en: string; pl: string; headFont: FontId; font: FontId }[] = [
  { en: 'Clean', pl: 'Czysty', headFont: 'inter', font: 'inter' }, { en: 'Office', pl: 'Biurowy', headFont: 'opensans', font: 'opensans' }, { en: 'Modern', pl: 'Nowoczesny', headFont: 'grotesk', font: 'dm' }, { en: 'Technical', pl: 'Techniczny', headFont: 'plex', font: 'plex' },
  { en: 'Elegant', pl: 'Elegancki', headFont: 'playfair', font: 'lato' }, { en: 'Bookish', pl: 'Książkowy', headFont: 'crimson', font: 'crimson' }, { en: 'Classic', pl: 'Klasyczny', headFont: 'baskerville', font: 'source' }, { en: 'Editorial', pl: 'Redakcyjny', headFont: 'merriweather', font: 'opensans' },
  { en: 'Light', pl: 'Lekki', headFont: 'raleway', font: 'nunito' }, { en: 'Strong', pl: 'Mocny', headFont: 'archivo', font: 'work' }, { en: 'Friendly', pl: 'Przyjazny', headFont: 'poppins', font: 'nunito' }, { en: 'Academic', pl: 'Uczelniany', headFont: 'garamond', font: 'garamond' },
];
const COLOUR_SETS: { en: string; pl: string; accent: string; mark: string; paper: string }[] = [
  { en: 'Navy and brick', pl: 'Granat i cegła', accent: '#1f3a5f', mark: '#a13d1c', paper: '#ffffff' }, { en: 'Ink only', pl: 'Sam atrament', accent: '#1b1f26', mark: '', paper: '#ffffff' }, { en: 'Green on warm white', pl: 'Zieleń na ciepłej bieli', accent: '#0e6b54', mark: '', paper: '#fbfaf6' }, { en: 'Teal and orange', pl: 'Morski i pomarańcz', accent: '#0a6b6b', mark: '#b3500f', paper: '#ffffff' },
  { en: 'Wine and ochre', pl: 'Wino i ochra', accent: '#7a2048', mark: '#7a5a18', paper: '#ffffff' }, { en: 'Slate and blue', pl: 'Łupek i niebieski', accent: '#55606e', mark: '#24507a', paper: '#ffffff' }, { en: 'Violet on cool white', pl: 'Fiolet na chłodnej bieli', accent: '#5b3f8c', mark: '', paper: '#f6f7f9' }, { en: 'Umber and olive', pl: 'Umbra i oliwka', accent: '#5a4038', mark: '#4c5a2a', paper: '#fbfaf6' },
];

export function TemplatePicker({ onPick }: { onPick?: () => void }) {
  const { t, uiLang, doc, set, lang } = useEditor();
  const [group, setGroup] = useState<Group | 'all'>('all');
  const shown = TEMPLATES.filter((x) => group === 'all' || x.group === group || (group === 'photo' && ['passport', 'sidebar', 'slate'].includes(x.id)));
  const resume = useMemo<Resume>(() => (visibleSections(doc.resume).length > 1 ? doc.resume : sampleResume(lang)), [doc.resume, lang]);
  return (
    <>
      <Select label={t('Kind of template', 'Rodzaj szablonu')} hideLabel value={group} onChange={setGroup} options={[{ value: 'all' as const, label: t('All templates', 'Wszystkie szablony') }, ...GROUPS.map((g) => ({ value: g, label: GROUP_NAMES[uiLang][g] }))]} />
      <div className="tpls" role="radiogroup" aria-label={t('Template', 'Szablon')}>
        {group === 'all' && doc.settings.own && (
          <button type="button" role="radio" aria-checked={doc.settings.template === 'own'} className="tpl" onClick={() => { set(templateSettings('own', doc.settings)); onPick?.(); }}>
            <span className="thumb" aria-hidden="true" inert><Sheet resume={resume} settings={templateSettings('own', doc.settings)} lang={lang} /></span>
            <span className="tname">{t('As in your file', 'Jak w Twoim pliku')}</span>
          </button>
        )}
        {shown.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={doc.settings.template === x.id} className="tpl" onClick={() => { set(templateSettings(x.id, doc.settings)); onPick?.(); }}>
            <span className="thumb" aria-hidden="true" inert><Sheet resume={resume} settings={templateSettings(x.id, doc.settings)} lang={lang} /></span>
            <span className="tname">{x.name[uiLang]}{isSafe(x) && <small title={t('One text column, read in order by parsers', 'Jedna kolumna tekstu, czytana po kolei przez systemy')}>ATS</small>}</span>
          </button>
        ))}
      </div>
    </>
  );
}

export function DesignPanel({ onFit }: { onFit: () => void }) {
  const { t, doc: { settings: s }, set, uiLang } = useEditor();
  const [tab, setTab] = useState<'template' | 'colour' | 'type' | 'details'>('template');
  const fonts = FONT_IDS.map((id) => ({ value: id, label: FONTS[id][0], style: { fontFamily: `'${FONTS[id][0]}'` } }));
  const ratio = contrast(s.mark || s.accent, s.paper);
  const name = (list: readonly string[], en: string[], pl: string[]) => list.map((value, i) => ({ value, label: uiLang === 'pl' ? pl[i] : en[i] }));
  return (
    <div className="pad stack">
      <Segmented tabs label={t('Design', 'Wygląd')} value={tab} onChange={setTab} options={[{ value: 'template', label: t('Template', 'Szablon') }, { value: 'colour', label: t('Colour', 'Kolor') }, { value: 'type', label: t('Type', 'Tekst') }, { value: 'details', label: t('Details', 'Detale') }]} />
      {tab === 'template' && <TemplatePicker />}
      {tab === 'colour' && (
        <>
          <div className="field"><span className="lab" id="cset-l">{t('Ready sets', 'Gotowe zestawy')}</span>
            <div className="csets" role="group" aria-labelledby="cset-l">{COLOUR_SETS.map((c) => <button key={c.en} type="button" aria-pressed={s.accent === c.accent && s.mark === c.mark && s.paper === c.paper} onClick={() => set({ accent: c.accent, mark: c.mark, paper: c.paper })}><i style={{ background: c.accent }} /><i style={{ background: c.mark || c.accent }} /><span>{t(c.en, c.pl)}</span></button>)}</div></div>
          <Swatches label={t('Main colour', 'Kolor główny')} value={s.accent} options={ACCENTS.map(([value, en, pl]) => ({ value, label: t(en, pl) }))} onChange={(accent) => set({ accent })} custom={t('Any colour', 'Dowolny kolor')} />
          <Switch label={t('Second colour for headings and icons', 'Drugi kolor nagłówków i ikon')} checked={Boolean(s.mark)} onChange={(on) => set({ mark: on ? (s.accent === '#a13d1c' ? '#1f3a5f' : '#a13d1c') : '' })} />
          {s.mark && <Swatches label={t('Second colour', 'Drugi kolor')} value={s.mark} options={ACCENTS.map(([value, en, pl]) => ({ value, label: t(en, pl) }))} onChange={(mark) => set({ mark })} custom={t('Any second colour', 'Dowolny drugi kolor')} />}
          {ratio < 4.5 && <p className="callout warn"><Icon name="eye" />{t(`Contrast ${ratio.toFixed(1)}:1 on this paper. Headings will be hard to read in print; 4.5:1 is the usual minimum.`, `Kontrast ${ratio.toFixed(1)}:1 na tym tle. Nagłówki będą słabo widoczne w druku; przyjęte minimum to 4,5:1.`)}</p>}
          <Swatches label={t('Text colour', 'Kolor tekstu')} value={s.text} options={[['#1b1f26', 'Black', 'Czarny'], ['#2b3442', 'Graphite', 'Grafit'], ['#3a2f2a', 'Brown black', 'Brązowoczarny']].map(([value, en, pl]) => ({ value, label: t(en, pl) }))} onChange={(text) => set({ text })} custom={t('Any text colour', 'Dowolny kolor tekstu')} />
          <Swatches label={t('Page background', 'Tło strony')} value={s.paper} options={PAPERS.map((value, i) => ({ value, label: [t('White', 'Białe'), t('Warm white', 'Ciepła biel'), t('Cool white', 'Chłodna biel'), t('Pale green', 'Blada zieleń'), t('Pale rose', 'Blady róż'), t('Pale blue', 'Blady błękit')][i] }))} onChange={(paper) => set({ paper })} />
        </>
      )}
      {tab === 'type' && (
        <>
          <div className="field"><span className="lab" id="tset-l">{t('Ready pairs', 'Gotowe pary krojów')}</span>
            <div className="tsets" role="group" aria-labelledby="tset-l">{TYPE_SETS.map((c) => <button key={c.en} type="button" aria-pressed={s.headFont === c.headFont && s.font === c.font} onClick={() => set({ headFont: c.headFont, font: c.font })}><b style={{ fontFamily: `'${FONTS[c.headFont][0]}'` }}>{t(c.en, c.pl)}</b><small style={{ fontFamily: `'${FONTS[c.font][0]}'` }}>{FONTS[c.font][0]}</small></button>)}</div></div>
          <Select label={t('Body font', 'Krój tekstu')} value={s.font} options={fonts} onChange={(font) => set({ font })} />
          <Select label={t('Heading font', 'Krój nagłówków')} value={s.headFont} options={fonts} onChange={(headFont) => set({ headFont })} />
          <Slider label={t('Text size', 'Wielkość tekstu')} unit="pt" min={7.5} max={13} step={0.1} value={s.size} onChange={(size) => set({ size })} />
          <Slider label={t('Size of the name', 'Wielkość nazwiska')} unit="%" min={60} max={160} step={1} value={Math.round(s.nameScale * 100)} onChange={(v) => set({ nameScale: v / 100 })} />
          <Slider label={t('Size of headings', 'Wielkość nagłówków')} unit="%" min={70} max={150} step={1} value={Math.round(s.headScale * 100)} onChange={(v) => set({ headScale: v / 100 })} />
          <Slider label={t('Spaced letters in headings', 'Rozstrzelenie liter w nagłówkach')} unit="%" min={0} max={20} step={1} value={Math.round(s.track * 100)} onChange={(v) => set({ track: v / 100 })} />
          <div><Switch label={t('Name in capitals', 'Nazwisko wersalikami')} checked={s.nameCaps} onChange={(nameCaps) => set({ nameCaps })} />
            <Switch label={t('Headings in capitals', 'Nagłówki wersalikami')} checked={s.headCaps} onChange={(headCaps) => set({ headCaps })} />
            <Switch label={t('Justified text', 'Tekst wyjustowany')} checked={s.justify} onChange={(justify) => set({ justify })} /></div>
          <Slider label={t('Line height', 'Interlinia')} min={1.15} max={1.8} step={0.01} value={s.leading} onChange={(leading) => set({ leading })} />
          <Slider label={t('Space between parts', 'Odstępy')} min={0.4} max={2} step={0.05} value={s.gap} onChange={(gap) => set({ gap })} />
          <Slider label={t('Margins', 'Marginesy')} unit="mm" min={8} max={28} step={0.5} value={s.margin} onChange={(margin) => set({ margin })} />
          {infoOf(s).layout !== 'single' && <Slider label={t('Side column', 'Boczna kolumna')} unit="%" min={22} max={45} step={0.5} value={s.side} onChange={(side) => set({ side })} />}
          <Button icon="wand" size={40} onClick={onFit}>{t('Fit on one page', 'Zmieść na jednej stronie')}</Button>
        </>
      )}
      {tab === 'details' && (
        <>
          <Select label={t('Section headings', 'Nagłówki sekcji')} value={s.heading} onChange={(heading) => set({ heading: heading as Settings['heading'] })} options={name(HEADINGS, ['As in the template', 'Line below', 'Line above', 'No decoration', 'Small capitals', 'Bar on the left', 'Filled block', 'Between lines', 'Short stroke', 'Dotted line', 'Double line', 'Outlined box'], ['Jak w szablonie', 'Linia pod spodem', 'Linia nad nagłówkiem', 'Bez ozdób', 'Wersaliki', 'Pasek z lewej', 'Pełny blok', 'Między liniami', 'Krótka kreska', 'Linia kropkowana', 'Linia podwójna', 'Ramka'])} />
          <Select label={t('Points', 'Punktory')} value={s.bullets} onChange={(b) => set({ bullets: b as Settings['bullets'] })} options={name(BULLETS, ['Dot', 'Dash', 'Square', 'Ring', 'None', 'Triangle', 'Diamond', 'Tick'], ['Kropka', 'Kreska', 'Kwadrat', 'Kółko', 'Bez znaku', 'Trójkąt', 'Romb', 'Ptaszek'])} />
          <Select label={t('Skills', 'Umiejętności')} value={s.tags} onChange={(v) => set({ tags: v as Settings['tags'] })} options={name(TAG_LOOKS, ['As in the template', 'In one line', 'Tags', 'List', 'Outlined tags', 'In columns'], ['Jak w szablonie', 'W wierszu', 'Etykiety', 'Lista', 'Etykiety z obrysem', 'W kolumnach'])} />
          <Segmented label={t('Levels of languages and skills', 'Poziomy języków i umiejętności')} value={s.levels} onChange={(levels) => set({ levels })} options={[{ value: 'text', label: t('Text', 'Tekst') }, { value: 'dots', label: t('Dots', 'Kropki') }, { value: 'bar', label: t('Bar', 'Pasek') }]} />
          <Select label={t('Dates', 'Daty')} value={s.dates} onChange={(d) => set({ dates: d as Settings['dates'] })} options={name(DATES, ['As typed', '03.2025', 'Mar 2025', '2025'], ['Tak jak wpisane', '03.2025', 'mar 2025', '2025'])} />
          <div><Switch label={t('Icons next to contact data', 'Ikony przy kontakcie')} checked={s.icons} onChange={(icons) => set({ icons })} />
            <Switch label={t('Initial of the company', 'Inicjał firmy przy wpisie')} checked={s.logos} onChange={(logos) => set({ logos })} />
            <Switch label={t('Page numbers', 'Numery stron')} checked={s.numbers} onChange={(numbers) => set({ numbers })} /></div>
          <Segmented label={t('Paper', 'Papier')} value={s.format} onChange={(format) => set({ format })} options={[{ value: 'a4', label: 'A4' }, { value: 'letter', label: 'US Letter' }]} />
        </>
      )}
    </div>
  );
}

export function PhotoOptions() {
  const { t, doc: { resume: { photo } }, setResume, openPhoto } = useEditor();
  const put = (c: Partial<Resume['photo']>) => setResume((r) => ({ ...r, photo: { ...r.photo, ...c } }));
  return (
    <div className="stack">
      <Button icon="photo" size={40} onClick={() => openPhoto()}>{t('Crop and adjust', 'Kadruj i popraw')}</Button>
      <Select label={t('Shape', 'Kształt')} value={photo.shape} onChange={(shape) => put({ shape })} options={[{ value: 'auto', label: t('As in the template', 'Jak w szablonie') }, { value: 'circle', label: t('Circle', 'Koło') }, { value: 'rounded', label: t('Rounded', 'Zaokrąglone') }, { value: 'square', label: t('Square', 'Kwadrat') }, { value: 'portrait', label: t('Portrait 35:45', 'Portret 35:45') }, { value: 'oval', label: t('Oval', 'Owal') }, { value: 'arch', label: t('Arch', 'Łuk') }]} />
      <Select label={t('Place', 'Miejsce')} value={photo.place} onChange={(place) => put({ place })} options={[{ value: 'auto', label: t('As in the template', 'Jak w szablonie') }, { value: 'left', label: t('Header, left', 'Nagłówek, z lewej') }, { value: 'right', label: t('Header, right', 'Nagłówek, z prawej') }, { value: 'side', label: t('Side column', 'Boczna kolumna') }]} />
      <Slider label={t('Size', 'Wielkość')} unit="%" min={60} max={150} step={1} value={photo.size} onChange={(size) => put({ size })} />
      <Slider label={t('Border', 'Ramka')} unit="px" min={0} max={8} step={0.5} value={photo.border} onChange={(border) => put({ border })} />
      <Switch label={t('Show on this CV', 'Pokaż na tym CV')} checked={!photo.hidden} onChange={(v) => put({ hidden: !v })} />
    </div>
  );
}

export function PropertiesPanel() {
  const ed = useEditor();
  const { t, doc: { resume, settings }, selected: x, lang } = ed;
  const keep = useRef<Range | null>(null);
  const [link, setLink] = useState<string | null>(null);
  if (!x) return null;
  const found = x.type === 'entry' || x.type === 'bullet' ? findEntry(resume, x.id) : null;
  const section = x.type === 'section' ? resume.sections.find((s) => s.id === x.id) : x.type === 'bullet' ? resume.sections.find((s) => s.id === x.id) : undefined;
  const exec = (cmd: string, value?: string) => document.execCommand(cmd, false, value);
  const two = infoOf(settings).layout !== 'single';
  const address = link?.trim() ?? '';
  const url = /^(https?:|mailto:|tel:)/i.test(address) ? address : /^[^\s@/]+@[^\s@]+\.[a-z]{2,}$/i.test(address) ? `mailto:${address}` : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(address) ? `https://${address}` : '';
  const askLink = () => {
    const sel = getSelection();
    const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
    if (!range || range.collapsed || !document.getElementById('live-sheet')?.contains(range.commonAncestorContainer)) return ed.toast({ text: t('Select some text on the sheet first', 'Najpierw zaznacz tekst na kartce') });
    keep.current = range.cloneRange();
    setLink('');
  };
  const putLink = () => {
    if (!url) return;
    setLink(null);
    setTimeout(() => {
      const range = keep.current!;
      (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer as Element : range.commonAncestorContainer.parentElement)?.closest<HTMLElement>('[contenteditable]')?.focus();
      const sel = getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
      exec('createLink', url.replace(/[()\s]/g, ''));
    }, 30);
  };
  const prose = section && ['summary', 'text'].includes(section.kind) ? section : null;
  const note = found && SHAPE[found.section.kind] === 'timeline' && !BULLETED.includes(found.section.kind) && found.entry.text.trim() ? found.entry : null;
  const asList = () => ed.setResume((r) => (prose ? mapSection(r, prose.id, (s) => ({ ...s, text: toggleList(s.text) })) : mapEntry(r, note!.id, (e) => ({ ...e, text: toggleList(e.text) }))), false);
  return (
    <div className="pad stack">
      {link !== null && (
        <Dialog title={t('Link on the chosen words', 'Link na zaznaczonych słowach')} closeLabel={t('Close', 'Zamknij')} width={440} onClose={() => setLink(null)} footer={<Button kind="primary" size={40} disabled={!url} onClick={putLink}>{t('Insert', 'Wstaw')}</Button>}>
          <form onSubmit={(e) => { e.preventDefault(); putLink(); }}><Field autoFocus label={t('Address', 'Adres')} placeholder="portfolio.example.com" value={link} onChange={setLink} hint={t('A page or an e-mail address', 'Strona albo adres e-mail')} /></form>
        </Dialog>
      )}
      <div className="prophead"><Button icon="back" kind="quiet" size={36} onClick={() => ed.select(null)}>{t('Look of the CV', 'Wygląd CV')}</Button><h2>{targetName(resume, x, lang, t)}</h2></div>
      {x.type !== 'photo' && x.type !== 'header' && x.type !== 'contact' && (
        <div className="field"><span className="lab">{t('Selected text', 'Zaznaczony tekst')}</span>
          <div style={{ display: 'flex', gap: 6 }} onPointerDown={(e) => e.preventDefault()}>
            <IconButton icon="bold" label={t('Bold (Ctrl B)', 'Pogrubienie (Ctrl B)')} onClick={() => exec('bold')} /><IconButton icon="italic" label={t('Italic (Ctrl I)', 'Kursywa (Ctrl I)')} onClick={() => exec('italic')} />
            <IconButton icon="link" label={t('Link', 'Link')} onClick={askLink} />{(prose || note) && <IconButton icon="list" label={t('List of points', 'Lista punktów')} onClick={asList} />}
          </div></div>
      )}
      {x.type === 'photo' && <PhotoOptions />}
      {x.type === 'header' && <><Button icon="edit" size={40} onClick={() => ed.openForm('contact')}>{t('Edit name and contact', 'Edytuj nazwisko i kontakt')}</Button>
        <Switch label={t('Icons next to contact data', 'Ikony przy kontakcie')} checked={settings.icons} onChange={(icons) => ed.set({ icons })} />
        {!resume.photo.src && <Button icon="photo" size={40} onClick={() => ed.openPhoto()}>{t('Add a photo', 'Dodaj zdjęcie')}</Button>}</>}
      {x.type === 'contact' && <p className="note">{t('Drag the handle to change the order of contact items.', 'Przeciągnij uchwyt, aby zmienić kolejność danych kontaktowych.')}</p>}
      {found && SHAPE[found.section.kind] === 'timeline' && <EntryForm brief entry={found.entry} kind={found.section.kind} />}
      {found && <Switch label={t('Show on this CV', 'Pokaż na tym CV')} checked={!found.entry.hidden} onChange={() => ed.setResume((r) => hide(r, { type: 'entry', id: found.entry.id }), false)} />}
      {x.type === 'section' && section && (
        <>
          <Button icon="edit" size={40} onClick={() => ed.openForm(section.id)}>{t('Open the form', 'Otwórz formularz')}</Button>
          {two && <Segmented label={t('Column', 'Kolumna')} value={inSide(section) ? 'side' : 'main'} onChange={(col) => ed.setResume((r) => mapSection(r, section.id, (s) => ({ ...s, col })), false)} options={[{ value: 'main', label: t('Main', 'Główna') }, { value: 'side', label: t('Side', 'Boczna') }]} />}
          <Switch label={t('Start on a new page', 'Zacznij od nowej strony')} checked={section.newPage} onChange={(newPage) => ed.setResume((r) => mapSection(r, section.id, (s) => ({ ...s, newPage })), false)} />
          <Switch label={t('Show on this CV', 'Pokaż na tym CV')} checked={!section.hidden} onChange={() => ed.setResume((r) => hide(r, x), false)} />
        </>
      )}
      <p className="note">{t('Alt with the up or down arrow moves what the cursor is in.', 'Alt i strzałka w górę lub w dół przenosi element, w którym stoi kursor.')}</p>
    </div>
  );
}
