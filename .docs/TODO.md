# CVForge: TODO

Work list for any coding agent or person. Read `AGENTS.md`, the README and the [search plan](../docs/seo.md) first. Tick a task only after `npm run verify` passes.

## State (2026-12-31)

Version 3.4.0, live at https://cvforge.dawidolko.pl. No back end, no account, no upload. Types, lint, unit tests, the build and the check of the export run before every deploy.

Progress: 75% (6 of 8 tasks of this list are done, each counts as one).

## Who can take what

| Who | Open tasks | Start with |
| --- | --- | --- |
| An agent alone | 1 | Browser check before a deploy. |
| An agent, then a person reads it | 0 | nothing |
| Any person | 0 | nothing |
| The owner | 1 | Search phrases. |
| The lawyer | 0 | nothing |

## Open

- [ ] **Browser check before a deploy.** `tests/browser-check.mjs` runs axe on the main pages in both themes and measures the loading of the page; it is started by hand and `deploy.yml` does not call it. Who: agent.
- [ ] **Search phrases.** `docs/seo.md` rests on knowledge of the subject, not on measured searches, and asks to compare it with Search Console once the pages are indexed. Who: person (the owner).

## Done

- [x] Editing on the sheet itself, drag and drop with the keyboard too, undo for everything.
- [x] 25 templates, 28 fonts, photo editor, 21 kinds of sections.
- [x] CV check of 86 rules in Polish and English, also for a dropped PDF or DOCX.
- [x] Import of PDF, DOCX, LinkedIn data and JSON Resume; export to PDF, DOCX, TXT, PNG and JSON.
- [x] Fit to an advert, cover letter, several CVs and versions.
- [x] Pages for every template, 24 example CVs and ten guides, with a check of titles, links and headings before each deploy.
