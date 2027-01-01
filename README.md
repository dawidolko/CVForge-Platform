<p align="center">
  <a href="https://cvforge.dawidolko.pl/"><img src="docs/screenshots/editor.webp" alt="The CVForge editor: outline on the left, the real sheet in the middle, templates on the right" width="100%"></a>
</p>

# CVForge

> **A CV builder that works on the sheet itself**: click a line to rewrite it, drag any part, add a photo, check it, print it.

**CVForge** has no separate form and preview. The text you click is the text on the paper. It comes with 25 templates, a CV check of 86 written-down rules in Polish and English, and exports to PDF, DOCX, TXT, PNG and JSON.

There is no backend, no account and no upload. The site is prerendered to files and served by GitHub Pages; your CV lives in your own browser and leaves it only when you export it yourself.

[![Deploy](https://github.com/dawidolko/CVForge-Platform/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/CVForge-Platform/actions/workflows/deploy.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![WCAG](https://img.shields.io/badge/WCAG%202.2-AA-16A34A?logo=accessibleicon&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://cvforge.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **Try it before you start**: the CV on the home page is the product itself. Change its texts, template and colour there and take it into the editor.
- **Edit in place**: every text on the sheet is editable, with bold, italic and links; the form beside it stays in step.
- **Drag anything**: sections, entries, points, skills and contact items, between columns and pages, with an insertion line. Alt and the arrow keys do the same.
- **Photo**: drop, paste or choose; crop, zoom, turn, eight ready looks side by side, brightness, contrast, warmth and colour strength, six shapes including 35:45. EXIF is removed and every template has a designed place for it.
- **25 templates** in seven groups, each drawn separately, with live thumbnails of your own data.
- **Design**: 28 open fonts with Polish letters and twelve ready pairs, ready colour sets, a contrast warning, sizes of the text, name and headings, margins, side column by dragging, heading and point styles, A4 or US Letter, page numbers, fit on one page.
- **21 kinds of sections**: the usual ones plus certificates, awards, publications, references, driving licences, links, QR code, signature and four free kinds.
- **CV check**: 86 rules in six areas, each with a reason, the place on the sheet and, where it is safe, a correction with undo. Also at `/cv-checker/` for a dropped PDF or DOCX.
- **Fit to an advert**: requirements are split into musts and extras and matched by word forms and synonyms, with the place that proves each one.
- **Files**: import PDF with its look (columns, colours, photo, type; also a scan or a flattened file, read on the device), DOCX, LinkedIn's data export, JSON Resume; export PDF with selectable text and links (through the browser's print window), DOCX with colours, links and the photo, TXT, PNG, JSON.
- **Suggestions**: summaries, points and skills for 24 trades, with gaps instead of made-up figures.
- **Before and after**: a saved version against the present CV, under a slider or side by side.
- **Phone**: full screen, two-finger zoom of the sheet and panels of the whole height.
- **Several CVs**, named versions, undo and redo for everything, a cover letter in the same design, typed on its own sheet.
- **Pages people search for**: every template, 24 example CVs with advert words, rewritten lines and questions for the job, ten guides and the open list of check rules, in English and Polish.

## Screenshots

| Home page | Photo |
| --- | --- |
| ![The home page with a working sample sheet](docs/screenshots/home.webp) | ![Cropping a photo in the editor](docs/screenshots/photo.webp) |

| CV check | Templates |
| --- | --- |
| ![Findings of the check beside the marked sheet](docs/screenshots/check.webp) | ![The gallery of CV templates by group](docs/screenshots/templates.webp) |

| On a phone | An example CV page |
| --- | --- |
| ![The editor on a phone with its bottom bar](docs/screenshots/phone.webp) | ![A cook CV example with advice](docs/screenshots/example.webp) |

## The CV check

| Area | Looks at |
| --- | --- |
| Reading by machines | Columns, contact data, section names, symbols, spaced-out letters, links |
| Completeness | Job title, profile, education, skills, language levels, left-over sample text, consent clause |
| Experience | Dates, gaps, overlaps, order, length of points, verbs, numbers, tense |
| Language | Empty phrases, passive voice, repeated words, misspellings, quotation marks, dashes, one-letter words |
| Form | Pages, type size, margins, contrast, photo on an English CV, link length |
| Privacy | PESEL, document and account numbers, marital status, family, beliefs, health, street address |

The result is a count of rules met per area, never one score: no tool knows how a given employer's system is set up. Rules live in `src/lib/check/rules.ts`, their words in `texts.ts`, and each has a test.

## Technology Stack

| Technology | Role |
| --- | --- |
| Next.js 16 (static export) | Every page is prerendered to files |
| React 19, TypeScript 5 | One document model shared by the editor, templates, check and exports |
| Tailwind CSS 4 | Reset and tokens; controls, site, editor and sheet have their own stylesheets |
| pdf.js, fflate, uqr | PDF import, DOCX and ZIP, QR codes; each loaded only when used |
| Tesseract.js | Text of a CV saved as a picture, in Polish and English; about 7 MB from the site itself, loaded only for such a file |
| GitHub Actions and Pages | Type check, lint, tests, build, export check and browser check before publishing |

## Design

The CV lies on a green cutting mat with a centimetre scale, because it is a piece of paper before it is a file. The editor around it stays neutral: white panels, one deep green for the next step, black for what is chosen, marker yellow only for "look here" on the sheet, red and amber only for findings. The interface is set in one typeface, a subset of Mona Sans with a width axis, wide in headings and normal in controls; character comes from the documents. The dark theme uses neutral greys and keeps the sheet white, because that is what the printer produces.

## Accessibility

- One set of controls (`components/ui/kit.tsx`) with labels, visible focus and 44 px targets on touch screens.
- Everything that can be dragged can be moved with the keyboard; dialogs are native; messages are announced.
- Reduced motion is respected. The shared accessibility panel changes text size, contrast, font and motion.
- `tests/browser-check.mjs` runs axe-core on the main pages in both themes.

## Architecture

```
src/
  lib/          model, ops (pure edits), templates, pagination, history, library, imports, exports
  lib/check/    rules, words, advert match
  components/   cv/ (the sheet and its looks), editor/, ui/ (controls), pages and navigation
  content/      copy in both languages, example CVs, guides, the sample person
  app/          two root layouts (en, pl), pages, sitemap, list of sheets to render
scripts/        fonts.py, render-images.mjs, copy-vendor.mjs
tests/          node:test unit tests, export check, browser walk-through
docs/seo.md     phrases, the page answering each, titles and descriptions
```

- `components/cv/Sheet.tsx` draws every template. Pages use it with plain text; the editor passes its own editable text component, so content pages never load editor code.
- `lib/ops.ts` holds every edit as a pure function on paths such as `e:ID:title`; the canvas, the forms and the check all use it.
- `Paper.tsx` measures the blocks and `lib/paginate.ts` decides which move to the next page, on screen and in print alike.
- Each font is one file with Latin and Polish letters. Split files would break words inside the PDF.

## Getting Started

Node 22.15 or newer.

```bash
npm ci
npm run dev          # http://localhost:3000
npm run verify       # types, lint, unit tests, build, export check
npm run test:browser # headless Chrome walk-through and axe-core checks on out/
```

Pictures of templates, share pictures, screenshots and icons are committed. After changing a template or the editor, redraw them from a build (`npm run images shots` redraws only the screens):

```bash
npm run build && PLAYWRIGHT_CORE=/path/to/playwright-core/index.mjs CHROME_PATH=/path/to/headless-chromium npm run images && npm run build
```

`npm run test:browser` serves `out/` itself, runs the walk-through and axe-core checks in system Chrome, and runs before every deploy (`CHROME_PATH`, `BASE`, `AXE` and `PLAYWRIGHT_CORE` override the defaults).

Fonts are under the SIL Open Font License; the texts are in `public/fonts/OFL.txt`. The photographs in the example CVs are CC0, by Martin Miranda, Warren Wong, Gabriel Silvério and Foto Sushi; the source of each one is in `public/portraits/CREDITS.txt`. The people in them have nothing to do with the made-up names beside them.

## Support

If CVForge was useful to you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl).

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
