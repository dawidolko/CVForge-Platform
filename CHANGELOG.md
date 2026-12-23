# Changelog

## 2.0.0 (unreleased)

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
