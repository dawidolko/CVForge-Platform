<p align="center">
  <a href="https://cvforge.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="CVForge: web platform. The preview is the print" width="100%"></a>
</p>

# CVForge

> 📄 **The preview is the print** — a CV builder with an ATS check, rendering the same A4 sheet on screen and on paper

**CVForge** turns a form into a finished CV. Fill in your details, choose one of ten templates, see the text an applicant tracking system would read, and save an A4 sheet that looks exactly like the preview.

There is no backend, no account and no upload. The site is prerendered to files and served by GitHub Pages; your CV lives in your own browser and leaves it only when you export it yourself.

[![Deploy](https://github.com/dawidolko/CVForge-Platform/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/CVForge-Platform/actions/workflows/deploy.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![WCAG](https://img.shields.io/badge/WCAG%202.2-AA-16A34A?logo=accessibleicon&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://cvforge.dawidolko.pl/)** · [Screenshots](#️-screenshots) · [Getting started](#-getting-started)

---

## 🎯 Key Features

- **Robot view**: beside the sheet, the plain text a parser reads, in its order. Each fault jumps to the field that causes it.
- **The preview is the print**: one A4 element is scaled on screen and sent to the printer, with page breaks between whole entries.
- **Full-screen builder** (`/builder/`, `/pl/kreator/`): section rail, form and live sheet; on a phone a switch and a thumb bar.
- **Several CVs**: a version for every job, with duplicate, rename, delete, undo, redo and autosave.
- **Your structure**: reorder sections and entries by drag or keyboard, hide them, add your own, add a cropped photo if you want one.
- **Ten templates**, each marked as single-column or made for human readers; eight accents, four font pairs, three densities.
- **Job match** against a pasted advert and a **line coach** for bullet points. Neither invents anything.
- **Cover letter** with the same look.
- **Export and import**: PDF through print, DOCX, plain text, JSON Resume, JSON backup; PDF import with review.
- **Pages people search for**: every template, twelve example CVs and four guides, in English and Polish.
- **Nothing leaves the device**: a static site with no server, no account and no third-party requests.

---

## 🖼️ Screenshots

| The forge | The builder |
| --- | --- |
| ![The hero: a CV sheet filling itself while a scanner line reads it](docs/screenshots/hero.webp) | ![The builder with sections, form and live A4 sheet](docs/screenshots/builder.webp) |

| Robot view | Templates |
| --- | --- |
| ![The parser view with an ATS readiness score](docs/screenshots/robot.webp) | ![The gallery of ten CV templates](docs/screenshots/templates.webp) |

| On a phone | An example CV page |
| --- | --- |
| ![The builder on a phone with the thumb bar](docs/screenshots/phone.webp) | ![A driver CV example with advice](docs/screenshots/example.webp) |

---

## 🔎 The ATS check

| Rule | What it counts |
| --- | --- |
| Contact details | E-mail shape, phone and town |
| Job title | Present |
| Profile | 150 to 700 characters |
| Employment dates | Every position has a start date |
| Descriptions | Positions described in points |
| Numbers | Points that quantify |
| Action verbs | At least half of the points open with one (English and Polish) |
| Skills | 5 to 18 named |
| Layout | One text column, no photo |
| Length | 150 to 750 words |
| Characters | No symbols that break text extraction |
| Placeholders | No `[blank]` left from a pattern |

---

## 🎬 Demo

<p align="center">
  <img src="docs/readme/demo.webp" alt="CVForge: the hero, the builder and the robot view" width="80%">
</p>

---

## 🛠️ Technology stack

| Technology | Role |
| --- | --- |
| Next.js 16 (static export) | Every page is prerendered to files |
| React 19, TypeScript 5 | The CV model is a type shared by templates and exports |
| Tailwind CSS 4 | Design tokens and layout; the sheet has its own stylesheet |
| pdf.js, fflate | PDF import and DOCX export, both loaded only when used |
| GitHub Actions and Pages | Type check, lint, tests, build and export check before publishing |

---

## 🎨 Design

A forge beside a print shop: soot and ember for the hero and dark theme, zinc and white paper for the light one. Display type is Big Shoulders, text is Archivo, and what the robot reads is set in IBM Plex Mono. The sheet stays ink on white in both themes, because that is what the printer produces.

---

## ♿ Accessibility

- Every input has a label; reordering works from the keyboard with the arrow keys on each handle.
- Dialogs use the native element, status messages are announced, and there is a skip link.
- With reduced motion the hero is a still, complete sheet; otherwise it has a pause button.
- axe-core reported no violations on the main pages in both themes when this was written.
- The shared accessibility panel changes text size, contrast, font and motion.

---

## 📐 Architecture

```
src/
  lib/          model, templates, pagination, robot view, ATS rules, job match,
                line coach, JSON Resume, DOCX, PDF text parsing, library, history
  components/   cv/ (the sheet, ten looks in cv.css), builder/, the forge hero, pages
  content/      copy in both languages, example CVs, guides
  app/          two root layouts (en, pl), pages, sitemap, share-picture list
scripts/        copy-pdfjs.mjs, render-images.mjs
tests/          node:test unit tests and the export check
```

- One template engine (`components/cv/Sheet.tsx`) writes the markup; `lib/templates.ts` picks the columns and `cv.css` the look.
- `Paper.tsx` measures the blocks and asks `lib/paginate.ts` which ones move to the next page. Printing clones that sheet.
- The builder keeps its whole library in an undo history and saves it to `localStorage`.
- The score counts twelve rules in `lib/ats.ts`. It is a checklist, not a promise about any employer's system.

---

## 🚀 Getting started

Node 22.15 or newer.

```bash
npm ci
npm run dev        # http://localhost:3000
npm run verify     # types, lint, unit tests, build, export check
```

Template pictures, share pictures and icons are committed. After changing a template or an example, redraw them:

```bash
npm run build && PLAYWRIGHT_CORE=/path/to/playwright-core/index.mjs CHROME_PATH=/path/to/headless-chromium npm run images && npm run build
```

Fonts are under the SIL Open Font License; the texts are in `public/fonts/OFL.txt`.

---

## 📄 License

MIT © [Dawid Olko](https://dawidolko.pl)

---

## 👨‍💻 Author

**Dawid Olko** · Fullstack / AI Developer

[Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
