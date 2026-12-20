# Content system for the CASMI 2026 final-report deck

You are writing the slide CONTENT for an interactive React + reveal.js presentation that
explains the attached final report to someone who has never seen the report, the PDF, or
the experiments. The reader has NO access to the PDF. Every fact they need must be on a
slide, in plain English.

The report text is at `source/report.txt`. It is the only source of truth.
Do not invent numbers, names, ranks, dates, or claims. If the report does not claim it,
do not write it.

## Output files

Write ONLY the JSON file named in your brief. Valid JSON, UTF-8, pretty printed with
2-space indentation. No Markdown fences, no comments, no trailing commas, no prose
before or after the JSON.

## Top-level JSON shape

```json
{
  "slides": [ Slide, Slide, ... ]
}
```

## Slide shape

```json
{
  "id": "a03",
  "section": "assignment",
  "layout": "split",
  "kicker": "THE ASSIGNMENT · 03",
  "title": "One spectrum in, 25 ranked structures out",
  "subtitle": "optional, only for cover/statement/closing",
  "lead": "One or two short sentences that frame the slide.",
  "blocks": [ Block, Block, ... ],
  "notes": "optional presenter notes, 1 to 3 sentences"
}
```

Fields:

- `id`: exactly the id given in the slide plan.
- `section`: one of `opening`, `assignment`, `background`, `method`, `results`,
  `discussion`, `limits`, `closing`.
- `layout`:
  - `cover`: title slide. Uses title, subtitle, lead, `event`, `byline`.
  - `standard`: text blocks in one column.
  - `split`: text blocks on the left; the block with `"span": "side"` on the right.
  - `full`: title and lead, then a single full-width viz block.
  - `statement`: a big statement slide with stats or a quote; minimal text.
  - `closing`: final slide. Uses title, subtitle, lead, `byline`, `links`.
- `kicker`: small uppercase label, format like `"THE ASSIGNMENT · 03"` or
  `"METHOD · 06"`.
- `title`: short, specific, at most 70 characters. No clickbait.
- `lead`: at most 240 characters. Can mention the key idea of the slide.
- `blocks`: array of Block objects. Required except for cover/closing where it may be
  empty. For `split` put the viz block LAST and give it `"span": "side"`.
- `notes`: optional, at most 450 characters.
- Cover/closing extra fields:
  - `event`: e.g. `"Data Mining 2026 · Final Report · Interactive explainer"`.
  - `byline`: array of strings, e.g. `["Erik Andreasson · Chalmers / NTHU", "..."]`.
  - `links`: optional array of `{ "label": "...", "href": "..." }` (use only links
    given in the brief).

## Block types

### Text

```json
{ "type": "p", "text": "A short paragraph, at most 280 characters." }
```

```json
{ "type": "bullets", "items": ["Point one.", "Point two."] }
```
At most 5 bullets, each at most 150 characters.

```json
{ "type": "stats", "items": [
  { "value": "0.429", "label": "public MRR@25", "note": "final submission" }
] }
```
2 to 4 items. `value` is the big number or short phrase; `label` is a tiny uppercase
label; `note` is optional and at most 70 characters.

```json
{ "type": "callout", "tone": "key", "title": "Why it matters", "text": "At most 240 characters." }
```
`tone` is one of `key`, `warn`, `info`, `note`. `title` optional.

```json
{ "type": "terms", "items": [
  { "term": "SMILES", "def": "A line of text that spells out a molecule's structure." }
] }
```
2 to 6 terms. Each definition at most 130 characters.

```json
{ "type": "steps", "items": [
  { "title": "Retrieve", "text": "Collect structures whose mass matches the query." }
] }
```
3 to 5 steps, each text at most 150 characters.

```json
{ "type": "formula", "tex": "\\mathrm{MRR@25} = \\frac{1}{N}\\sum_{i=1}^{N} \\frac{1}{r_i}", "caption": "..." }
```
`tex` is KaTeX-compatible. Keep it short and correct.

```json
{ "type": "quote", "text": "...", "cite": "Report, Section IV" }
```

### Structured data

```json
{ "type": "table", "caption": "Final leaderboard results", "source": "Report, Table III",
  "columns": ["Configuration", "Public", "Private"],
  "rows": [["Our engine alone (COCONUT + LOTUS)", "0.289", "0.237"], ["...", "...", "..."]],
  "highlightRows": [4] }
```
Rows must have one cell per column. `highlightRows` contains 0-based row indexes.
Keep cell text short (at most 48 characters). Tables are rendered interactive (sortable,
row highlight), so no extra explanation is needed inside the block.

### Closing material

```json
{ "type": "glossary", "terms": [
  { "term": "Adduct", "def": "The ion that carries the charge, such as [M+H]+.", "tag": "spectrometry" }
] }
```
Use for the glossary slides. 8 to 12 terms per slide, definition at most 120 characters.
`tag` optional.

```json
{ "type": "quiz", "questions": [
  { "q": "What does MRR@25 reward most?", "options": ["Rank 2", "Rank 1", "Any rank up to 25", "The molecular mass"],
    "answer": 1, "explain": "Rank 1 earns 1.0; rank 2 earns 0.5." }
] }
```
Exactly 4 options per question, `answer` is the 0-based index. 4 to 6 questions per
slide.

```json
{ "type": "contributors", "items": [
  { "name": "Erik Andreasson", "share": "25%", "focus": "Data exploration, cleaning, and report writing" }
] }
```
Use only for the author-contributions slide.

```json
{ "type": "references", "items": [ { "id": 1, "text": "Full reference text." } ] }
```
Use only for the references slide. Copy the 11 references from the report.

## Viz blocks

A viz block is:

```json
{ "type": "viz", "viz": "mrr-explorer", "span": "side", "title": "optional small chart title",
  "props": { ... }, "caption": "One sentence under the chart. At most 180 characters." }
```

`span` is `"side"` for a split slide and `"full"` for a full slide.

### Available viz components and their props

1. `outline-map`
   props: `{ "parts": [ { "roman": "I", "title": "Introduction", "job": "What this part does (one sentence).", "key": "Short label of what the reader gets." } ] }`
   Use 6 to 8 parts. The report outline is Abstract, I Introduction, II Methodology,
   III Results, IV Discussion, V Conclusion, VI Contributions, References. `job` at
   most 110 characters.

2. `mrr-explorer`
   props: `{ "samples": [1, 1, 2, 4, 8, 25, 0, 0] }`
   Eight sample ranks shown as an illustrative eight-query example; `0` means the
   correct structure is absent from the top 25. The widget lets the reader change
   each rank and shows the resulting mean reciprocal rank. Mark it as illustrative
   in the caption if you use sample ranks.

3. `mass-window`
   props: `{ "ppm": 20, "precursorMz": 301.14, "adduct": "[M+H]+" }`
   Interactive neutral-mass calculator and ppm window; the candidate scatter is
   illustrative. Caption should explain the real rule: all catalogue structures within
   ±20 ppm of the neutral mass become candidates.

4. `isomer-share`
   props: `{ "share": 92.4 }`
   Donut plus an illustrative toggle between mass-only and fragment evidence. Caption
   must name the 300-molecule held-out set and that 92.4% of wrong rank-1 answers had
   the same formula as the correct structure.

5. `spectrum-lab`
   props: `{ "maxCuts": 2 }`
   A schematic molecule graph where the reader cuts up to two bonds to explain
   measured peaks. Caption should say it is a simplified illustration of the engine's
   step: cut one or two bonds from a fixed selection of 24 bonds.

6. `corpus-tabs`
   props: `{ "enveda": { "spectra": 1150000, "molecules": 183000, "medianPeaks": 138 },
             "public": { "spectra": 1380000, "molecules": 95000, "medianPeaks": 20 },
             "overlapPct": 1.4, "libraries": 11 }`
   Tabs for spectra, molecules, median peaks. Caption explains Enveda-180 versus the
   ten public libraries. Use the report's approximate figures ("about") in the copy.

7. `pipeline-map`
   props: `{ "stages": [ { "id": "spectra", "label": "Test spectra", "note": "raw MS/MS input", "detail": "One or two sentences." }, ... ] }`
   Use 5 to 7 stages. Clicking a stage shows its detail. For the full system slide
   use stages: test spectra, public main candidate list, our engine (40 candidates),
   RRF merge (k = 3; weights 1 and 0.6; keep 40), public reorder, top 25 SMILES.
   For the integration slide, you may use stages that explain replacing the second
   candidate source and the scorer averaging.

8. `rrf-playground`
   props: `{ "k": 3, "wMain": 1, "wSecond": 0.6, "main": ["A", "B", "C", "D", "E"], "second": ["D", "F", "B", "G", "A"] }`
   Interactive reciprocal rank fusion. The two lists are illustrative. Caption must
   give the real settings from the report (k = 3, main weight 1, our list 0.6) and
   that RRF uses only ranks. Use generic candidate labels such as A to G.

9. `feature-anatomy`
   props: `{ "groups": [ { "name": "Spectral match scores", "count": 5, "examples": "Five scores: square-root or linear intensities, with and without IDF." }, ... ] }`
   Counts must sum to 47 and match the report: 5 spectral match scores, 5 ranks,
   5 mass/profile features, 32 evidence summaries (8 measurements × mean, maximum,
   minimum, standard deviation). `examples` at most 130 characters.

10. `stack-tree`
    props: `{ "stacks": 5, "modelsPerStack": [ { "name": "LambdaRank model", "count": 2, "note": "Two models on the 47 features with different fold assignments." }, ... ], "rrfK": 60, "keep": 40 }`
    Total models must be 25. Explain the five models per stack in the note fields.
    The widget shows 5 stacks × 5 models and the final RRF.

11. `glacier-panel`
    props: `{ "threshold": 0.2, "margin": 0.1, "candidates": 11996, "molecules": 366, "seconds": 307 }`
    Interactive on/off reordering of same-formula candidates. Caption: GLACIER predicts
    a spectrum from a structure; a candidate takes the lead only if its GLACIER score is
    above 0.20 and beats the current leader by 0.10; only [M+H]+ molecules are reordered.

12. `runtime-gantt`
    props: `{ "limitHours": 9, "phases": [ { "label": "Engine alone", "hours": 2.0, "note": "about 2 hours" }, { "label": "Engine inside the pipeline", "hours": 4.93, "note": "about 4 h 56 min" }, { "label": "Full run", "hours": 5.2, "note": "about 5 h 12 min of the 9 allowed" } ] }`
    Interactive timeline. Use the report's runtimes.

13. `results-bars`
    props: `{ "unit": "MRR@25", "max": 0.5, "categories": ["..."],
               "series": [ { "name": "Public", "values": [0.138, ...] } ],
               "reference": { "label": "Public mass-only baseline", "value": 0.107 },
               "highlight": 2, "note": "optional short note" }`
    Use for the Progress Report 1, Progress Report 2, standalone final, Table III,
    and GLACIER gains charts. `values` must match `categories` length. `max` should be
    slightly above the largest value. `highlight` is an optional 0-based index.
    For Table III use two series: Public and Private. Keep category labels short
    (at most 34 characters). Put exact values in the values array; the widget prints
    them on hover.

14. `progress-arc`
    props: `{ "milestones": [ { "label": "Mass-only baseline", "score": "0.107", "detail": "Public leaderboard, mass error only." }, ... ] }`
    Use 4 to 6 milestones. Each detail at most 150 characters. The labels in your
    brief give the milestones to use.

15. `precursor-fix`
    props: `{ "flaggedRows": 52460, "flaggedPct": 2.07, "goodAt20ppmPct": 44, "wrongPpm": 2400, "rightPpm": 1.3 }`
    Interactive toggle between the shipped precursor_error_ppm column and the
    formula-recomputed value. Caption must say the 20 ppm filter would have discarded
    spectra that were actually good, and that the fix's leaderboard effect was not
    measured.

16. `transformer-viz`
    props: `{ "params": 7550000, "queries": 300, "rightFormula": 141, "unseen": 150, "correctUnseen": 0, "loss": 0.726 }`
    Interactive dot grids: 141 of 300 queries got a candidate with the right formula;
    0 of 150 unseen molecules got the correct structure.

17. `noise-band`
    props: `{ "pairs": [ { "label": "Final submission", "public": 0.429, "private": 0.339 }, { "label": "Unchanged public pipeline", "public": 0.487, "private": 0.358 }, { "label": "Standalone five-stack COCONUT", "public": 0.278, "private": 0.241 } ],
              "rerun": { "a": 0.339, "b": 0.343 } }`
    Interactive public-to-private dumbbell chart. Use the report's pairs. Caption
    mentions the rerun and the roughly 0.01 noise.

18. `peak-cleaner`
    props: `{ "floorPct": 1, "cap": 128, "minSpacing": 0.04 }`
    Interactive synthetic spectrum (illustrative) with sliders for the intensity floor
    (0 to 5% of the base peak) and the peak cap (32 to 256). Caption explains the real
    order: remove peaks below 1% of the base peak, keep at most 128 strongest, square
    root and normalize to unit length, then ms_entropy with 0.04 Da minimum spacing.

19. `optimism-trap`
    props: `{ "local": 0.856, "leaderboard": 0.138, "gains": [ { "label": "Optimistic local set", "value": 0.035 }, { "label": "Public leaderboard", "value": 0.013 }, { "label": "Private leaderboard", "value": 0.0 } ] }`
    Interactive comparison of a local development score and a leaderboard score, plus
    the GLACIER gain on three evaluation sets. Caption: local sets that always contain
    the truth measure ranking only, not reach.

## Writing rules

1. Plain English first. Explain every piece of jargon the first time it appears.
   Assume the reader knows nothing about mass spectrometry, machine learning, or Kaggle.
2. Every number must match the report. Do not round differently. Prefer the report's
   own qualifiers ("about", "only", "roughly").
3. No em dashes and no en dashes anywhere in the JSON strings. Use commas, colons,
   parentheses, or the word "to". Hyphens inside compound words are fine.
4. Do not use the word "we" for the presenters. The authors are "the team"; refer to
   them by name when needed. (Quotes copied from the report are fine.)
5. No hype. No promises the report does not make. No "revolutionary", "game-changing",
   "unprecedented".
6. Each slide does one job. Do not repeat the same paragraph on several slides; build
   the explanation step by step across the deck.
7. Captions for illustrative widgets must say "illustrative" when the widget's data is
   schematic rather than measured.
8. Keep within the character limits. If a fact does not fit, split it into a second
   bullet or put it in `notes`; do not shrink the font in your mind.
9. Use the exact section order from the slide plan. Do not add, remove, or reorder
   slides. Do not change slide ids.
10. Titles and leads should teach, not tease. Avoid questions as titles unless a
    statement slide is explicitly asking one.
