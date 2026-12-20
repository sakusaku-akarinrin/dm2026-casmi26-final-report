# CASMI 2026 Final Report — Interactive Explainer

An interactive web presentation of the Data Mining 2026 final report:

**Retrieval and Ranking for Molecule Identification in the Enveda CASMI 2026 Competition**  
Erik Andreasson, Napon Jirapakatawee, Diana Hudani Kisyono, Plum Kaekeengam

Live: https://dm2026-casmi26-final-report.vercel.app

## What is inside

- 55 slides across 8 sections: opening, the assignment, background, method, results, discussion, limits and future, close.
- 19 live React visualizations: MRR explorer, neutral-mass window, isomer-share donut, bond-cutting molecule, corpus tabs, report outline map, clickable pipeline, RRF playground, 47-feature anatomy, 25-model stack tree, GLACIER reorder, runtime Gantt, results bars, progress arc, precursor-bug dot grid, transformer dot grids, public/private noise band, peak cleaner, and optimism trap.
- Interactive glossary, sortable tables, self-check quiz, speaker notes, contents drawer and keyboard shortcuts (`G`, `N`, `?`, `F`, `O`, `Esc`).
- Built with React 19, TypeScript, Vite and reveal.js. Not plain HTML.

## Run locally

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # production build in dist/
npm run preview  # serve the build at http://127.0.0.1:4173
npm run validate # check the slide content against the deck schema
```

## Content and source

- `source/report.txt` is the text of the six-page final report; every number and claim on a slide comes from it.
- `src/content/part1.json` to `part4.json` hold the slide content. They were written by the `agy` agent from `docs/plan-part*.md` and checked with `scripts/validate-content.mjs`.
- `src/components/viz/` holds the interactive visualizations; `src/components/blocks/` holds text, table, quiz, glossary and reference blocks.

## Design notes

The deck uses a 1600 x 900 reveal.js stage, a dark instrumentation palette, section accent colours, per-slide fade-in animations, and prefers-reduced-motion support. Charts use illustrative data where the report has no per-candidate data; those cases are labelled as illustrative on the slide.

## Credits

Report authors: Erik Andreasson, Napon Jirapakatawee, Diana Hudani Kisyono, Plum Kaekeengam.  
Interactive explainer built for the Data Mining 2026 final report.
