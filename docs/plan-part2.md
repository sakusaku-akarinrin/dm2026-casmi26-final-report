# Part 2 slide plan — Method (the engine and the final pipeline)

Read `docs/content-system.md`, then `source/report.txt`, then this plan. Write ONLY
`src/content/part2.json` with 11 slides, in this order. Do not touch any other file.

This part explains Section II of the report step by step. The reader is a beginner.
Define every term. Use the report's numbers exactly. No em dashes or en dashes.

## m01 — the whole system — section `method`, layout `full`
- title: `The idea: retrieve candidates, then rank them by their fragments`.
- lead: the task is treated as retrieval and ranking. A catalogue supplies possible
  structures; a ranker decides which of them best explain the measured peaks.
- viz `pipeline-map` with 6 stages:
  1. `spectra`: Test spectra, note "raw precursor m/z, adduct and peaks", detail about
     the hidden rerun producing raw spectra for about 400 molecules.
  2. `public`: Public main candidate list, note "the pipeline's first source", detail
     that this list is produced by the strong public pipeline.
  3. `engine`: Our engine, note "40 ranked candidates", detail that the engine builds
     its own candidate list from the catalogue, fragment features and 25 models.
  4. `rrf`: RRF merge, note "k = 3; weights 1 and 0.6; keep 40", detail that
     reciprocal rank fusion merges the two lists using only ranks.
  5. `reorder`: Public reorder, note "models and rank-1 rules", detail about the
     pipeline's forward spectrum models, neural scorer and rank-1 rules.
  6. `top25`: Top 25 SMILES, note "the submission", detail that the merged, reordered
     top 25 is written to the submission file.
- caption: the team's own contributions to this pipeline are the engine, the GLACIER
  reordering step inside its list, and a neural scorer they trained themselves.

## m02 — toolbox — section `method`, layout `standard`
- title: `What the team used`.
- lead: a small set of tools does most of the work. Each item below is named in the
  report.
- table (interactive) with columns Tool | Role, rows:
  - RDKit 2026.03.3 | Canonicalises SMILES with the organiser tautomer rules and reduces each structure to InChIKey14.
  - ms_entropy | Final peak cleaning with a 0.04 Da minimum peak spacing.
  - C++ fragmentation kernel | Cuts one or two of a fixed selection of 24 bonds and builds fragment profiles; COCONUT alone produces about 55.7 million fragment masses.
  - LightGBM (LambdaRank) | 25 models in five stacks; 31 leaves, maximum depth 8, learning rate 0.05, 200 boosting rounds.
  - Neural fingerprint scorer | One per stack; predicts a candidate's fingerprint from the spectrum. Final plugin: width 320, 4 layers, 8 attention heads.
  - GLACIER | Published model that predicts a spectrum from a structure; used to reorder same-formula candidates.
  - COCONUT and LOTUS | Open natural-product structure databases added to the candidate catalogue.
  - Reciprocal rank fusion | Merges ranked lists using only the ranks.
  - Kaggle dataset and notebook | Packages the engine, its 25 models, the catalogue and the compiled C++ kernel for the offline rerun.
- caption: "Tools, models and data named in the report." Source: "Report, Sections II and III".
- callout: the public pipeline is other people's work; the team's own pieces are the
  engine, the GLACIER reordering step and the neural scorer it trained.

## m03 — identity and candidate retrieval — section `method`, layout `standard`
- title: `Step 1: every spectrum becomes a mass, and every mass becomes a shortlist`.
- lead: candidates are collected before any model runs. The rule is simple and wide.
- steps (4):
  1. Canonicalise each structure with RDKit 2026.03.3 and the organisers' tautomer
     rules, then reduce it to InChIKey14. Keep one entry per structure that is neutral,
     connected and has a positive exact mass.
  2. Convert the test precursor m/z and adduct into the neutral mass, taking charge
     and multimers such as [2M+H]+ into account.
  3. Keep every catalogue structure within ±20 ppm of that neutral mass as a candidate.
  4. For each adduct, keep up to three spectra with the most peaks as the evidence for
     that molecule.
- callout: the final catalogue contains the training structures plus the COCONUT and
  LOTUS natural-product databases.

## m04 — peak cleaning — section `method`, layout `split`
- title: `Step 2: clean the peaks before comparing them`.
- lead: raw spectra arrive with hundreds of peaks and wildly different intensities.
  Cleaning makes them comparable without changing what is being asked.
- bullets: remove peaks below 1% of the base peak; keep at most the 128 strongest peaks;
  take the square root of intensities and normalise to unit length; clean once more
  with ms_entropy at 0.04 Da minimum peak spacing; the square root reduces the
  dominance of a few large peaks so the many small fragment peaks, which carry most of
  the structural information, also count.
- viz `peak-cleaner` with floorPct 1, cap 128, minSpacing 0.04. Caption: the spectrum
  is synthetic and illustrative; the cleaning rules are the report's.

## m05 — catalogue — section `method`, layout `split`
- title: `Step 3: build a catalogue wider than the training set`.
- lead: the largest single gain came from the catalogue, not from the model.
- stats (3 or 4): 275,810 training structures; COCONUT and LOTUS added; 55.7 million
  fragment masses from COCONUT alone; 1.4% overlap between Enveda and public
  libraries.
- bullets: most test structures do not occur in the training data, so candidates must
  also come from external natural-product databases; the catalogue keeps one entry per
  structure that is neutral, connected and has a positive exact mass; the COCONUT
  catalogue alone produces about 55.7 million fragment masses, so the fragmentation
  step is written in C++ rather than Python; adding PubChem and metabolite databases
  was tested and hurt, as the discussion explains.
- callout: a molecule whose correct structure is missing always scores zero, so adding
  the right structures raises the score even if the ranker is unchanged.

## m06 — fragmentation kernel — section `method`, layout `split`
- title: `Step 4: break bonds to explain the peaks`.
- lead: each candidate becomes a molecular graph, and the question becomes: which
  fragments could this graph produce?
- bullets: the engine cuts one or two bonds chosen from a fixed selection of 24 bonds;
  for each resulting piece it records the mass and whether it needed one or two cuts;
  this gives a fragment profile for every candidate; the measured peaks are then
  compared with that profile; the comparison is what separates isomers that share a
  formula and a mass.
- viz `spectrum-lab` with maxCuts 2. Caption: a schematic molecule where you cut up
  to two bonds; it illustrates the engine's fragmentation step, not a measured
  spectrum.

## m07 — 47 features — section `method`, layout `full`
- title: `Step 5: 47 features describe how well a candidate explains the spectrum`.
- lead: every query-candidate pair becomes 47 numbers. None of them names the
  candidate, so the model cannot take shortcuts.
- viz `feature-anatomy` with 4 groups:
  - Spectral match scores, count 5, examples about square-root or linear intensities,
    with and without IDF weighting. IDF lowers the weight of peaks that occur in many
    spectra.
  - Ranks, count 5, examples about where each of those scores puts the candidate among
    the query's candidates.
  - Mass and profile, count 5, examples: mass error in ppm, size of the fragment
    profile, number of two-cut fragments, number of spectra, number of candidates.
  - Evidence summaries, count 32, examples: eight measurements such as the fraction of
    matched peaks, the explained intensity and the size of the largest unmatched peak,
    each summarised by its mean, maximum, minimum and standard deviation.
- caption: counts sum to 47. The model sees evidence about fragment matches only, not
  the SMILES, formula or identity of the candidate.

## m08 — learning to rank — section `method`, layout `full`
- title: `Step 6: five stacks, 25 models, one ranked list`.
- lead: ranking candidates is a learning-to-rank problem. For each molecule, the
  candidates are the items, and the correct structure is the only relevant item.
- viz `stack-tree` with stacks 5, modelsPerStack:
  - LambdaRank models, count 2, note "Two LightGBM models on the 47 features, trained
    with different fold assignments."
  - Combiner, count 1, note "Combines their outputs using 16 features."
  - Top-10 reorder, count 1, note "Reorders the top 10 candidates using 36 features."
  - Neural fingerprint model, count 1, note "Predicts the candidate's molecular
    fingerprint from the spectrum."
  rrfK 60, keep 40.
- bullets: LightGBM with the LambdaRank objective learns the order of candidates
  within a query; each model uses 31 leaves, maximum depth 8, learning rate 0.05 and
  200 boosting rounds; folds are split by molecule so no molecule appears in both
  training and evaluation; final models are retrained on all training molecules;
  five stacks are combined with reciprocal rank fusion with equal weights and k = 60;
  the 40 best candidates form the engine's list.

## m09 — GLACIER — section `method`, layout `split`
- title: `Step 7: GLACIER reorders candidates that share a formula`.
- lead: most wrong leaders are isomers of the correct structure. GLACIER attacks
  exactly that case.
- bullets: GLACIER is a published model that predicts a spectrum of a candidate
  structure, so a candidate can be scored by how well its predicted spectrum matches
  the measured one; inside the engine's list, a candidate takes the lead only if its
  GLACIER score is above 0.20 and beats the current leader by 0.10; the remaining
  candidates are ordered by their GLACIER scores; only molecules with an [M+H]+
  spectrum are reordered; in the final run GLACIER scored 11,996 candidates of 366
  molecules in 307 seconds.
- viz `glacier-panel` with threshold 0.2, margin 0.1, candidates 11996, molecules 366,
  seconds 307. Caption: schematic illustration of the reordering; the threshold,
  margin and counts are the report's.

## m10 — inside the public pipeline — section `method`, layout `full`
- title: `Step 8: place the engine inside a strong public pipeline`.
- lead: by November the strongest public notebooks scored around 0.48, well above the
  team's 0.289. The team could not close the gap by tuning its own engine, so it put
  the engine inside a public pipeline.
- viz `pipeline-map` with 6 stages about integration:
  1. `main`: Main candidate source, note "the pipeline's first list", detail "The
     public pipeline produces two candidate lists per molecule and merges them."
  2. `slot`: Second source replaced, note "our engine takes the slot", detail "The
     team replaced the pipeline's second candidate source with its own engine."
  3. `merge`: RRF merge, note "k = 3; main weight 1; our list 0.6", detail "The 40 best
     candidates are kept after fusion."
  4. `scorer`: Scorer averaging, note "two neural scorers", detail "Both scorers score
     every candidate; scores are standardised within each molecule and averaged with
     equal weight."
  5. `reorder`: Public reorder, note "models and rank-1 rules", detail "Forward
     spectrum models, a neural scorer and rules for rank 1."
  6. `output`: Top 25, note "the submission", detail "The final top 25 is written out."
- bullets: the team also replaced the pipeline's neural scorer with a combination of
  the public scorer and their own; their scorer is a larger version of the same
  architecture (width 320, 4 layers, 8 attention heads) trained with the public
  training code; the public pipeline itself is other people's work and builds on many
  Kaggle authors.
- caption: the final submission uses the engine as one of two candidate sources inside
  the public pipeline.

## m11 — runtime — section `method`, layout `split`
- title: `Step 9: make it survive the hidden 9-hour rerun`.
- lead: the notebook is rerun without internet access, so the engine, its 25 models,
  the catalogue and the compiled C++ kernel are packaged as a Kaggle dataset.
- bullets: the pipeline starts the engine as a separate process; the engine rebuilds
  all candidates and features from the raw test spectra at run time; when a molecule
  has no scored candidates, the engine falls back to ordering by mass error; on its
  own the engine takes about 2 hours; inside the public pipeline it takes about
  4 hours 56 minutes; the full run takes about 5 hours 12 minutes of the 9 allowed.
- viz `runtime-gantt` with limitHours 9, phases: Engine alone 2.0 hours; Engine inside
  the pipeline 4.93 hours; Full run 5.2 hours. Caption about the 9-hour limit.
- callout: the full run uses more than half the budget, which restricts how much more
  can be added.

Write the JSON now. Valid JSON, no markdown fences, 11 slides, no em dashes.
