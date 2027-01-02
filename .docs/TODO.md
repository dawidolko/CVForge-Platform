# CVForge: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README and the [search plan](../docs/seo.md) first. Tick a task only after `npm run verify` passes.

## State (2027-01-02)

Version 3.4.0, live at https://cvforge.dawidolko.pl. No back end, no account, no upload. Types, lint, unit tests, the build, the check of the export and the browser check run before every deploy.

Progress: 88% (7 of 8 tasks of this list are done, each counts as one).

## Who can take what

| Who | Open tasks | Start with |
| --- | --- | --- |
| An agent alone | 0 | nothing |
| An agent, then a person reads it | 0 | nothing |
| Any person | 0 | nothing |
| The owner | 1 | Search phrases. |
| The lawyer | 0 | nothing |

## Open

- [ ] **Search phrases.** `docs/seo.md` rests on knowledge of the subject, not on measured searches, and asks to compare it with Search Console once the pages are indexed. Who: person (the owner).

## Done

- [x] Editing on the sheet itself, drag and drop with the keyboard too, undo for everything.
- [x] 25 templates, 28 fonts, photo editor, 21 kinds of sections.
- [x] CV check of 86 rules in Polish and English, also for a dropped PDF or DOCX.
- [x] Import of PDF, DOCX, LinkedIn data and JSON Resume; export to PDF, DOCX, TXT, PNG and JSON.
- [x] Fit to an advert, cover letter, several CVs and versions.
- [x] Pages for every template, 24 example CVs and ten guides, with a check of titles, links and headings before each deploy.
- [x] Browser check before every deploy: `npm run test:browser` serves `out/` itself, runs the walk-through and axe-core checks in headless Chrome, and runs in `deploy.yml` before publishing.
