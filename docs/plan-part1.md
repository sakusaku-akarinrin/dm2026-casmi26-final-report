# Part 1 slide plan — Opening, the assignment, background

Read `docs/content-system.md` first, then `source/report.txt`. Write ONLY
`src/content/part1.json` with 15 slides, in this order. Do not touch any other file.
Do not add, remove, or reorder slides.

The audience is a beginner who has never seen the report, the PDF, or the experiments.
This part answers: what is the assignment, what is at stake, what do the words mean,
and what is the data. Use the report's own numbers. Use plain English.

## s01 — cover — section `opening`
- layout `cover`.
- title: `Retrieval and Ranking for Molecule Identification` (cover may exceed the
  70-character title limit so you can include the full report title if it fits).
- subtitle: one line explaining what the deck is (an interactive walkthrough of the
  Enveda CASMI 2026 final report for a reader who has never seen it).
- event: `Data Mining 2026 · Final Report · Interactive explainer`.
- byline: four authors and affiliations exactly as in the report:
  Erik Andreasson (Dept. of Computer Science and Engineering, Chalmers University of
  Technology; exchange student, National Tsing Hua University), Napon Jirapakatawee,
  Diana Hudani Kisyono, Plum Kaekeengam (Institute of Information Systems and
  Applications, National Tsing Hua University). No email addresses.
- lead: one sentence on what the reader will understand by the end.

## s02 — hook — section `opening`, layout `statement`
- title: `One spectrum. 25 guesses. 400 molecules.`
- lead: set the scene: an ionised molecule is broken apart, its fragments are recorded
  as peaks, and a machine must rank at most 25 possible structures for each of about
  400 unpublished natural products.
- stats (4): 2,539,608 training spectra; ~400 test molecules; 25 ranked guesses per
  molecule; 0.429 final public MRR@25.
- one callout: why this is hard (the correct structure may not be in the training
  data, and many candidates share the same mass).

## s03 — four numbers — section `opening`, layout `standard`
- title: `The project in four numbers`.
- lead: the score is the mean reciprocal rank at 25 (MRR@25); the whole story fits in
  four scores.
- stats (4): 0.107 mass-only baseline; 0.289 the team's engine alone; 0.429 final
  submission on the public leaderboard; 0.339 the same submission on the private
  leaderboard.
- bullets: 2 to 3 points explaining what changed between the first and last number:
  external natural-product structures, 47 fragment features, and placement inside a
  strong public pipeline. Mention the two bottlenecks: reach and isomers, both
  explained later.
- notes: the public leaderboard is computed on part of the test set; the private
  leaderboard is the held-out part. Do not call the scores accuracy.

## s04 — report outline — section `opening`, layout `full`
- title: `How the report is built, and how this deck follows it`.
- lead: the report uses a standard project structure; use it as the map.
- viz `outline-map` with 8 parts: Abstract, I Introduction, II Methodology,
  III Results of Submissions, IV Discussion, V Conclusion, VI Contributions,
  References. For each: `job` (what that part does) and `key` (what the reader gets).
  The Introduction defines the task and the two bottlenecks. Methodology describes the
  engine, features, five model stacks, GLACIER and pipeline integration. Results
  reports the two progress reports and the final round. Discussion explains what
  worked, what did not, and why. Conclusion lists limitations and future work.
  Contributions gives each author a 25% share. References lists 11 sources.
- caption: this deck adds background and plain-language definitions on top of the
  report's outline.

## s05 — the assignment — section `assignment`, layout `standard`
- title: `The assignment: identify a molecule from its wreckage`.
- lead: Enveda CASMI 2026 is a Kaggle code competition. Each test molecule is an
  unpublished natural product; its MS/MS spectrum is the only evidence.
- bullets: (1) for about 400 test molecules, return up to 25 candidate structures as
  SMILES strings, ordered from most to least likely; (2) a candidate counts as correct
  if its InChIKey14 matches the true structure after tautomer canonicalisation, so
  stereochemistry is ignored; (3) the competition is a code competition: the notebook
  is rerun on a hidden test set without internet access and within a 9-hour limit;
  (4) every candidate list must be built from the raw test spectra at run time.
- callout: the score rewards rank 1 heavily; putting the correct answer second halves
  its contribution.

## s06 — inputs — section `assignment`, layout `split`
- title: `What the machine is given`.
- lead: one row is one spectrum: a precursor mass, an adduct, a peak list, and
  acquisition metadata.
- bullets: training rows carry a label: the structure as a SMILES string and an
  InChIKey14; the test rows have no label; the training file has 2,539,608 labelled
  spectra of 275,810 distinct structures from 11 spectral libraries.
- exam-like table or terms block listing: precursor m/z, adduct, peak list,
  instrument type, collision energy, SMILES label, InChIKey14 label. Keep it short.
- callout: the precursor m/z together with the adduct gives the neutral mass, and
  therefore a likely molecular formula.

## s07 — outputs — section `assignment`, layout `standard`
- title: `What the team must return`.
- lead: one row per molecule_id, with up to 25 ranked SMILES strings.
- steps (3): (1) group the test spectra by molecule; (2) build a candidate list for
  that molecule; (3) write the top 25 candidates in order, best first, as
  semicolon-separated SMILES.
- callout warn: a molecule whose correct structure is missing from the list scores
  zero, and the metric only looks at the first 25 positions.
- p: the metric compares the first block of the InChIKey (InChIKey14, which encodes
  atom connectivity) after tautomer canonicalisation; stereochemistry is ignored.

## s08 — the metric — section `assignment`, layout `split`
- title: `How the score works: mean reciprocal rank at 25`.
- lead: each molecule earns 1/r if its correct structure appears at rank r, and 0 if
  it is absent from the top 25. The final score is the average over molecules.
- blocks: formula block for MRR@25; bullets on why rank 1 matters (rank 1 = 1.0,
  rank 2 = 0.5, rank 25 = 0.04, absent = 0); callout: the metric is dominated by
  rank 1, so reordering ranks 2 to 25 barely moves it.
- viz `mrr-explorer` with samples `[1, 1, 2, 4, 8, 25, 0, 0]` (label the widget as an
  illustrative eight-query example in the caption).

## s09 — rules — section `assignment`, layout `standard`
- title: `The rules that shape every design choice`.
- lead: the hidden-test rerun is not a formality; it decides what can be shipped.
- stats (4): 9-hour limit; no internet; hidden test rerun; ~400 molecules.
- bullets: the submitted notebook is rerun on a hidden test set; it has no internet
  access; all candidates, features and scores must be produced from the raw test
  spectra at run time; anything computed in advance for the visible test molecules is
  useless. Mention that the team's full run took about 5 hours 12 minutes of the 9
  allowed.

## s10 — training data — section `assignment`, layout `split`
- title: `The training data is two different worlds glued together`.
- lead: the training file combines Enveda's own library with ten public libraries,
  and the hidden test looks much more like the first one.
- bullets: Enveda-180 contributes about 1.15 million spectra of about 183,000 mostly
  synthetic molecules, all on a timsTOF instrument, dense in peaks (median 138 per
  spectrum); the other ten public libraries contribute about 1.38 million spectra of
  about 95,000 molecules, mostly Orbitrap and QTOF, with sparser spectra (median 20
  peaks) and inconsistent collision-energy units; only 1.4% of Enveda molecules also
  appear in the public libraries; most test structures do not occur in the training
  data, so candidate structures must also come from external natural-product databases.
- viz `corpus-tabs` with enveda spectra 1150000, molecules 183000, medianPeaks 138;
  public spectra 1380000, molecules 95000, medianPeaks 20; overlapPct 1.4;
  libraries 11.

## s11 — bottlenecks — section `assignment`, layout `split`
- title: `Two bottlenecks: reach and isomer discrimination`.
- lead: a retrieval-and-ranking system can fail in two very different ways.
- bullets: reach: if the true structure is not in the catalogue, no ranker can recover
  it; isomer discrimination: many different structures share one molecular formula
  and therefore one mass, so mass evidence cannot tell them apart; on a 300-molecule
  held-out set, 92.4% of the wrong rank-1 answers had exactly the same formula as the
  correct structure; only the fragmentation pattern can separate such isomers.
- viz `isomer-share` with share 92.4. Caption must mention the 300-molecule held-out
  set.

## s12 — what the project teaches — section `assignment`, layout `standard`
- title: `What the project teaches`.
- lead: the report is also a lesson in how to do a data-mining project from end to end.
- terms or bullets (6 items, each mapped to a report part):
  1. Frame a messy real task as retrieval and ranking (Section I).
  2. Clean real data and question the shipped columns (Section IV-A).
  3. Build candidates, then engineer features that compare evidence (Section II-B, II-C).
  4. Use learning-to-rank and rank fusion instead of a single classifier (Section II-D).
  5. Design local evaluation that matches the real task (Section IV-D).
  6. Report honestly: what worked, what failed, and what the numbers mean (Sections III, IV, V).
- callout: the biggest gains came from better candidates and better evidence, not from
  bigger models.

## s13 — mass spectrometry in one minute — section `background`, layout `split`
- title: `Mass spectrometry in one minute`.
- lead: a tandem mass spectrometer weighs a molecule, breaks it, and weighs the pieces.
- bullets: an ionised molecule (the precursor) is selected by its mass-to-charge ratio
  (m/z); it is broken apart by collisions; the m/z and intensity of the resulting
  fragment ions are recorded as a list of peaks; the precursor m/z plus the adduct
  gives the neutral mass and therefore the likely molecular formula; the fragment peaks
  carry information about how the atoms are connected. The metric ignores
  stereochemistry; it compares connectivity.
- viz `spectrum-lab` with maxCuts 2. Caption must say it is a simplified illustration
  of the engine's fragmentation step, not a real spectrum.

## s14 — reading a spectrum — section `background`, layout `split`
- title: `Reading a spectrum: mass narrows the field`.
- lead: the precursor m/z and the adduct are converted into the neutral mass of the
  molecule, taking charge and multimers into account.
- bullets: all catalogue structures within ±20 ppm of that neutral mass become
  candidates; ppm is a relative mass error, so a 300 Da molecule at ±20 ppm has a
  window of only about ±0.006 Da; many isomers share the same mass and therefore pass
  the window together; the peaks must then separate them.
- viz `mass-window` with ppm 20, precursorMz 301.14, adduct "[M+H]+". Caption: the
  candidate scatter is illustrative; the ±20 ppm rule is the report's.
- callout: the adduct is the ion that carries the charge, for example [M+H]+; multimers
  such as [2M+H]+ are handled too.

## s15 — vocabulary — section `background`, layout `standard`
- title: `The words you will need`.
- lead: ten terms carry most of the report; the full glossary is at the end.
- glossary block with these 10 terms (one-line plain-English definitions):
  Tandem mass spectrum (MS/MS), Precursor ion, Adduct, Neutral mass, Molecular formula,
  Isomer, SMILES, InChIKey14, Candidate, Ranker, Retrieval, Learning to rank,
  Reciprocal rank fusion, MRR@25, ppm. Pick 12 of these at most, each definition at
  most 120 characters. Include at least: MS/MS, precursor, adduct, neutral mass,
  isomer, SMILES, InChIKey14, MRR@25, ppm, candidate, ranker, retrieval.
- callout: if a term is still unclear, the closing glossary repeats it with more detail.

Write the JSON now. Check: valid JSON, no markdown fences, 15 slides, no em dashes,
all numbers from the report.
