# Changelog

## Unreleased

### Added
- Browser check before every deploy: `npm run test:browser` serves `out/` itself, runs the walk-through and axe-core checks in headless Chrome, and stops publishing if anything fails.

## 3.4.0 (2026-12-30)

More to choose from, and an editor that uses the whole phone.

### Added
- Before and after: any saved version against the present CV, under a slider or side by side, with the rules passed, findings and words of both. An imported file is saved as a version at once.
- Eight ready looks of a photo to compare on tiles, one button that improves the light, contrast, warmth and colour strength, the picture before the changes, and two shapes: oval and arch. Only light and colour change.
- Suggestions of summaries, points and skills for 24 trades. Every figure is a gap to fill in, and the check reminds you of the gaps that stay.
- Fourteen typefaces, 28 in all, twelve ready pairs of them and eight ready sets of colours.
- Size of the name and of headings, spaced letters, capitals, justified text, three more heading styles, three more bullets, two more looks of skills, six more colours and three more page backgrounds.
- Full screen on a computer and a phone, two fingers to change the scale of the sheet, and panels that open to the whole height of the phone.

### Changed
- Photo changes are worked out on the pixels, so they look the same in every browser.

## 3.3.0 (2026-12-30)

An imported CV looks like the file it came from.

### Added
- The import takes over the look of a PDF, also of one that is only a picture: the tinted column, the colour band, the photo cut out of the page, the place, size and weight of the name and headings, the lines under them, colours, tags, italics, spacing and the nearest of our fonts. Everything stays text that can be edited.
- "As in your file" is the first template of an imported CV, so any other one can be tried and left again.
- Two typefaces: Poppins and Montserrat.
- Projects, courses, certificates, interests and references are read from a file too, and every section keeps the title and the order it has there.

### Changed
- Text in columns is read in the right order more often: a heading across both columns, a name printed beside a side column, lines that wrap, web addresses broken in two and tags set side by side.
- A certificate with a single year keeps its issuer and its date.
- "Fit on one page" looks at each column on its own in an imported CV.

## 3.2.0 (2026-12-30)

A CV saved as a picture can be opened too.

### Added
- A scan, or a PDF whose design program flattened it into one picture, is now read: the text is recognised on the device, two columns are kept apart, and the CV opens on the sheet with its name, contact, jobs, education, skills and consent clause. The button shows how far the reading is.
- The CV check says plainly when a file is only a picture, and how to get a PDF with real text.

### Changed
- The import understands more layouts: company before position, entries opened by a bullet, a school named once over several entries, points that run over two lines, grades beside dates, "still" for the present, and the town from a postal address.
- The English consent clause is recognised, and neither clause ends up in the description of the last job.

## 3.1.2 (2026-12-26)

A home page that fits a phone, and new pictures for shared links.

### Fixed
- The home page no longer scrolls sideways on a phone: the wall of templates is one column there.

### Changed
- Every shared page has a new picture: the page itself above a band with the logo, the name and the address.

## 3.1.1 (2026-12-25)

A small fix for phones.

### Fixed
- On a phone the support button no longer covers the portrait of the first screen: it appears once the reader has scrolled past it.

## 3.1.0 (2026-12-24)

### Added
- The home page opens with a real, full-size CV on a cutting mat with a centimetre scale. Its texts can be rewritten in place, the template and colour change beside it, and all of it goes along into the editor. A file can be opened there too.
- Six templates on the home page, each filled with the CV of another trade and large enough to read.
- A choice of look in the start window, and the empty contact form opened at once on a phone.
- Places for the first skill and language on an empty sheet; hints that fit the section (course and school, position and company).

### Changed
- A new look for the site and the editor: one wide typeface (a subset of Mona Sans), a neutral desk, sharper corners, underlined tabs, black for what is chosen and green for what to do next.
- The editor's top bar has the document on the left, the three views in the middle and the actions on the right; saving, pages and zoom are in a strip under the sheet. The outline is grouped into top, sections and foot of the sheet.
- On a phone the views are tabs under the bar, the panels close with Done, and the bottom bar follows the view that is open.
- The example CVs show real photographs (CC0, sources in `public/portraits/CREDITS.txt`) instead of drawn faces.
- The accessibility and support buttons stand on the right, away from where text and controls begin.
- New share pictures, screenshots and README banner; `npm run images shots` redraws only the screens.

### Fixed
- Starting from an empty sheet or a file no longer leaves the sample CV of the first visit in the list, and "A filled-in example" no longer changes the look of a CV saved earlier.
- Template thumbnails show the sample while the CV is still empty, instead of blank pages.

## 3.0.0 (2026-12-24)

### Added
- Editing on the sheet itself, with a toolbar for each part, dragging of sections, entries, points, skills and contact items, and keyboard moves.
- Photo window with crop, zoom, turn, brightness, four shapes, size, border and place; metadata is removed.
- Sections for certificates, courses, awards, publications, volunteering, references, interests, driving licences, links, QR code, signature and four free kinds.
- 25 templates in seven groups, 12 document fonts, free colours with a contrast warning, side column by dragging, US Letter, page numbers and fit on one page.
- CV check with 86 rules, reasons, places on the sheet, corrections and ignore; pages `/cv-checker/` and `/pl/sprawdz-cv/` for PDF and DOCX files.
- Advert match by requirement, with musts, extras and the lines that prove them.
- Named versions, import from DOCX and LinkedIn, export to PNG.
- Twelve more example CVs, six more guides, wide navigation menus, `docs/seo.md`.
- On every example page: words from adverts for the job, vague lines rewritten with facts, and questions, in both languages.
- All rules of the check with their reasons, open to read on the checker page.
- A second colour for headings and icons, a link window and a list button for the text on the sheet.
- The cover letter is typed on the sheet too and exports to DOCX, TXT and PNG.
- DOCX keeps the colours, sizes, margins, bold, italics, links, dates on the right and the photo.
- On a phone the tapped text is brought closer; the choice made on the home page carries over to the editor.

### Changed
- The whole look: light workspace, one green, Instrument Sans, one set of controls. The forge, embers and score are gone.
- The document model is generic; CVs saved by earlier versions are converted when opened.

### Fixed
- A Polish CV starts with a Polish name and clause, an English one without a clause.
- Fonts are one file per family, so Polish words stay whole in the PDF and in recruiting software.
- The Gazette photo no longer covers the contact line, long dates keep to one line, and the Frame border closes on every page.
- The support button hides while the accessibility panel is open.
- PDF import joins runs that touch and recognises the consent clause.

## 2.0.0 (never published on its own)

### Added
- A full-screen builder at `/builder/` and `/pl/kreator/`: section rail, live A4 sheet, phone layout with a thumb bar.
- Several CV versions side by side, undo and redo, section reordering by drag or keyboard, hidden and own sections.
- Optional photo with cropping, accent colours, four font pairs, three densities, one or two pages with real page breaks.
- "Robot view": the text a parser reads, in its order, with faults that jump to the field.
- Job match against a pasted advert, a line coach for bullet points and a matching cover letter.
- DOCX and plain text export, JSON Resume import and export, PDF import that recognises experience, education, skills and languages for review.
- Four templates (Gazette, Ledger, Monogram, Foundry), ten in total.
- Pages for every template, twelve example CVs and four guides, in English and Polish, with share pictures and a generated sitemap.
- Unit tests, an export check and linting in CI.

### Changed
- New identity: a forge and a print shop, with self-hosted Big Shoulders, Archivo, Source Serif and IBM Plex Mono.
- Next.js 16.5.3 (closes the advisories reported by `npm audit` for 16.4.2). CI runs on Node 24.
- CVs saved by the previous version are picked up as the first version in the new library.

### Fixed
- The type-size slider had no effect on the templates.
- `npm run lint` called a command that Next.js 16 no longer has.

### Removed
- The builder embedded in the home page and the stock photographs.
