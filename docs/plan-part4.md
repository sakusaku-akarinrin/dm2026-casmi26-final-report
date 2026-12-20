# Part 4 slide plan — Discussion, limitations, close

Read `docs/content-system.md`, then `source/report.txt`, then this plan. Write ONLY
`src/content/part4.json` with 20 slides, in this order. Do not touch any other file.

This part covers Sections IV, V and VI of the report and closes the deck. The reader
is a beginner. Use the report's numbers exactly. No em dashes or en dashes.

## d01 — what moved the score — section `discussion`, layout `standard`
- title: `What actually moved the score`.
- lead: five levers were measured. The biggest were better candidates and better
  evidence, not bigger models.
- table (interactive), caption "Measured levers, mixed development and leaderboard
  evidence", source "Report, Tables II and III and Section IV-C", columns
  ["Lever", "Measured effect", "Where"], rows:
  - ["Candidate catalogue (COCONUT)", "0.138 to 0.276 public", "Table II"]
  - ["47 fragment features", "0.237 to 0.726 development", "Section IV-C"]
  - ["Engine in the pipeline slot", "+0.040 public", "Table III"]
  - ["GLACIER ordering", "+0.013 public, no gain private", "Table III, Section IV-D"]
  - ["Five model stacks", "+0.002 public", "Table II"]
  - ["Deeper boosting, blends, rescue rules", "about 0.01 or less each", "Section IV-C"]
- callout warn: the development and leaderboard columns measure different things; read
  them separately.

## d02 — precursor error bug — section `discussion`, layout `split`
- title: `A 2,400 ppm bug hid in a shipped column`.
- lead: data exploration found an error in precursor_error_ppm, the column that says
  how well the measured precursor mass agrees with the labelled structure and adduct.
- bullets: 52,460 training spectra (2.07% of the file) are affected; one example is a
  formate adduct written [M+CH2O2]- whose error had been computed with one hydrogen too
  many, giving about 2,400 ppm instead of about 1.3 ppm; at a 20 ppm threshold, 44% of
  the flagged rows would have been good spectra; the team recomputed the error from
  the molecular formula and the normalised adduct; the effect of this fix on the
  leaderboard was not measured.
- viz `precursor-fix` with flaggedRows 52460, flaggedPct 2.07, goodAt20ppmPct 44,
  wrongPpm 2400, rightPpm 1.3. Caption: toggle between the shipped value and the
  recomputed value; the dot grid shows the 2.07% share.

## d03 — preprocessing nulls — section `discussion`, layout `standard`
- title: `Preprocessing: three changes, no gain`.
- lead: the team tested preprocessing changes on a 300-molecule held-out set and
  stopped when none of them helped.
- bullets: they first audited the visible test data as prepared by the public
  pipeline. Every molecule had candidates in its mass window, every adduct was known,
  and the two main adducts had similar peak counts in test and training. That showed
  the pipeline handled the test format but gave no reason to change test preprocessing.
  The three changes were a higher intensity floor, a larger peak cap (224 instead of
  128), and linear instead of square-root intensities. None gave a clear gain, and
  linear was slightly worse. Training only on the Enveda timsTOF library lowered the
  leaderboard by 0.057, because the smaller training set also meant fewer candidate
  structures, and the loss in reach outweighed the better instrument match.
- callout: these changes alter which peaks are kept, but not how peaks are matched to
  candidate structures, and they add no missing candidates.

## d04 — catalogue lesson — section `discussion`, layout `split`
- title: `The catalogue lesson: chemistry must match the test`.
- lead: more structures are not always better. The right structures are.
- bullets: with only training structures the ranker scored 0.138; adding COCONUT
  doubled this to 0.276, and the gain held on the private leaderboard (0.149 to
  0.239); adding LOTUS raised the standalone public score to 0.289 but not the private
  score; adding PubChem to COCONUT lowered the public score to 0.197; adding the
  metabolite databases ChEBI and LIPID MAPS to COCONUT and LOTUS lowered it to 0.272.
  Those sources added structures of similar mass from chemistry unlike the test set,
  and the ranker had never been trained on such candidates. The lesson: candidates
  must match the test chemistry, and the ranker should be trained on the same kind of
  candidates it sees at prediction time.
- viz `results-bars` with unit "MRR@25", max 0.32, categories ["Training only",
  "+ COCONUT", "+ LOTUS (standalone best)", "+ PubChem (with COCONUT)",
  "+ ChEBI and LIPID MAPS (with C + L)"], one series "Public" values [0.138, 0.276,
  0.289, 0.197, 0.272]. Caption: public leaderboard, standalone catalogue variants.
  Make sure the two longer labels stay within the 34-character limit; shorten them
  if needed (for example "ChEBI + LIPID MAPS (with C + L)").

## d05 — features and models — section `discussion`, layout `split`
- title: `Features paid; bigger models did not`.
- lead: the move from eight mass features to 47 fragment features was aimed at isomer
  discrimination, and it worked. Further model work added little.
- bullets: on the development set the 47 features raised MRR@25 from 0.237 to 0.726;
  five stacks instead of one added 0.002; deeper boosting, blends and rescue rules for
  empty outputs each added about 0.01 or less; the team also tried a small
  spectrum-to-SMILES transformer (7.55M parameters) with beam search restricted to
  formulas matching the precursor mass; 141 of 300 queries received a candidate with
  the correct formula, but 0 of 150 unseen molecules received the correct structure;
  its training loss levelled off at 0.726 nats per token, which the team read as the
  model learning what valid SMILES strings look like rather than how peaks determine
  bonds.
- viz `transformer-viz` with params 7550000, queries 300, rightFormula 141, unseen 150,
  correctUnseen 0, loss 0.726. Caption: the formula constraint did most of the work;
  none of the 150 unseen molecules got the right structure, so the team returned to
  retrieval.
- callout: models built on the same features cannot add evidence that the features
  lack.

## d06 — the evaluation trap — section `discussion`, layout `split`
- title: `The most costly mistake: optimising a score that did not measure the task`.
- lead: the development set almost always contained the correct structure, so it
  measured ranking quality but not reach.
- bullets: weeks of work raised the local development score from 0.80 to 0.89 without
  any leaderboard gain; the same ranker that scored 0.856 locally scored 0.138 on the
  leaderboard; later the team built held-out sets in which some correct structures
  were missing from the catalogue, and treated their gains only as upper bounds;
  GLACIER reordering gained 0.035 on such an optimistic set, but only 0.013 on the
  public leaderboard and no gain on the private leaderboard.
- viz `optimism-trap` with local 0.856, leaderboard 0.138, gains: Optimistic local set
  0.035; Public leaderboard 0.013; Private leaderboard 0.0. Caption: local sets that
  always contain the truth measure ranking only, not reach.

## d07 — integration failures — section `discussion`, layout `standard`
- title: `Integration failures that looked like results`.
- lead: several submissions produced plausible but invalid scores. Each one is a
  lesson about the rerun.
- table (interactive), caption "Silent failures and what they taught", source "Report,
  Section IV-E", columns ["Failure", "Score", "Lesson"], rows:
  - ["Our scorer silently failed to load (mismatched config)", "0.484 (fallback to public scorer)", "A silent fallback is worse than a crash."]
  - ["New PubChem channel used at prediction but not at training", "0.259", "Training and prediction must see the same candidates."]
  - ["Reused files computed for the visible test molecules", "0.087", "Rebuild every submission from the raw test data."]
  - ["Hard-coded paths or the 9-hour limit", "Failed runs", "Package paths and respect the runtime cap."]
- callout: every submission must be rebuilt from the raw test data, training and
  prediction must see the same candidates, and a silent fallback is worse than a
  crash.

## d08 — public and private disagree — section `discussion`, layout `standard`
- title: `Public and private: the same story, lower numbers`.
- lead: all of the team's stronger submissions scored lower on the private
  leaderboard. Only a few weak ones, such as the train-only catalogue, rose slightly.
- table (interactive), caption "Public and private scores", source "Report, Section
  IV-F", columns ["Configuration", "Public", "Private"], rows:
  - ["Our final submission", "0.429", "0.339"]
  - ["Public pipeline, unchanged", "0.487", "0.358"]
  - ["Public forks we ran", "0.455 to 0.479", "about 0.35"]
  - ["Standalone five-stack COCONUT", "0.278", "0.241"]
- bullets: the ranking of the large steps was preserved; small public differences did
  not hold; rerunning the same configuration gave private scores of 0.339 and 0.343,
  likely because of GPU arithmetic, tie-breaking and runtime-dependent steps, so
  differences around 0.01 are close to the noise level even on the private board; the
  public score is computed on only part of the test set, where one molecule moving
  from rank 2 to rank 1 changes the score by several thousandths. The report therefore
  cannot say that GLACIER made the final submission worse.
- callout warn: future decisions should follow only differences clearly larger than
  this noise or confirmed on a held-out set.

## d09 — what the project taught — section `discussion`, layout `standard`
- title: `What the project teaches about doing data mining`.
- lead: six lessons that generalise beyond this competition.
- terms or bullets (6):
  1. Evaluation design is part of the method. A local set that always contains the
     answer measures ranking, not reach.
  2. Reach comes first. A missing structure scores zero no matter how good the ranker is.
  3. Candidate chemistry must match the test chemistry. Bigger is not always better.
  4. Models cannot add evidence that the features lack. The 47 fragment features did
     the work; deeper boosting did not.
  5. Silent failures look like results. A mismatched config or a stale file can produce
     a plausible score.
  6. Small public differences are noise. Trust held-out evidence and large effects.

## l01 — limitations — section `limits`, layout `split`
- title: `Three limitations`.
- lead: the report is explicit about what the system cannot do.
- terms (3):
  - Reach: the system can only return structures that are in its catalogues, so it
    cannot identify a molecule that is missing from them.
  - Isomers: structures with the same molecular formula remain difficult to separate,
    which limits how often the correct answer is ranked first.
  - Runtime: the full pipeline took about five of the nine permitted hours, which
    restricts how much can be added.
- stats: 3 limitations; about 5 h 12 min of 9 h used; 25 candidates maximum.
- callout: the engine is a strong ranker inside the reachable catalogue, not a
  generator of new structures.

## l02 — future work — section `limits`, layout `standard`
- title: `What the team would do next`.
- lead: four directions, all aimed at the two bottlenecks and the runtime cap.
- steps (4):
  1. Use held-out sets in which some correct structures are absent from the catalogue
     as the main local measure from the start, and make them larger.
  2. Expand the catalogue with further natural-product sources and their close
     analogues, instead of general chemical databases.
  3. Improve isomer separation with a stronger model that predicts spectra from
     structures, trained on data close to the test instrument.
  4. Replace more of the public components with the team's own and measure the
     contribution of each one separately.
- callout: the report's future work is honest about the cost: better evaluation and
  better chemistry, not just more model capacity.

## l03 — the verdict — section `limits`, layout `statement`
- title: `The verdict`.
- quote: use a direct quote from the report, for example: "The largest gains of our
  own engine came from adding relevant natural-product structures and fragment-based
  evidence, rather than from larger models." Cite "Report, Section V".
- stats (3): 0.429 public final; 0.339 private final; 0.289 engine alone.
- lead or p: one short paragraph: the team improved its own methods from a mass-only
  baseline of 0.107 to 0.289, and the final combined pipeline reached 0.429 public and
  0.339 private. The work is limited by reach, isomers and runtime.

## c01 — contributions — section `closing`, layout `standard`
- title: `Who did what`.
- lead: all four authors contributed equally to design, analysis, implementation,
  presentation materials and the report. Each also had one main focus.
- contributors (4):
  - Erik Andreasson, 25%, Data exploration, cleaning, and report writing.
  - Napon Jirapakatawee, 25%, Running experiments and video editing.
  - Diana Hudani Kisyono, 25%, Feature engineering.
  - Plum Kaekeengam, 25%, Data exploration and feature importance.

## c02 — five things — section `closing`, layout `standard`
- title: `Five things to remember`.
- lead: if you forget everything else, keep these.
- steps (5):
  1. The task is retrieval and ranking: find plausible structures by mass, then rank
     them by how well their fragments explain the peaks.
  2. Reach and isomers are the two bottlenecks.
  3. The candidate catalogue was the largest single gain, and its chemistry had to
     match the test.
  4. Fragment features did the real work; bigger models added little.
  5. Trust held-out evidence and large effects; small public differences are noise.

## c03 — glossary A to F — section `closing`, layout `standard`
- title: `Glossary: A to F`.
- lead: plain-English definitions for the terms used in the deck.
- glossary block with 9 terms:
  Adduct, Base peak, Candidate, Catalogue, Collision energy, Development score,
  Molecular fingerprint, Fragment profile, IDF (inverse document frequency).
  Definitions at most 120 characters. Tags optional.

## c04 — glossary G to M — section `closing`, layout `standard`
- title: `Glossary: G to M`.
- lead: plain-English definitions for the terms used in the deck.
- glossary block with 10 terms:
  InChIKey14, Isomer, LambdaRank, Learning to rank, LightGBM, MRR@25, ms_entropy,
  Multimer, Neutral mass, ppm.

## c05 — glossary N to Z — section `closing`, layout `standard`
- title: `Glossary: N to Z`.
- lead: plain-English definitions for the terms used in the deck.
- glossary block with 9 terms:
  Precursor, Public and private leaderboard, RDKit, Reciprocal rank fusion (RRF),
  SMILES, Tandem mass spectrum (MS/MS), Tautomer, timsTOF, Neutral-loss scan? No.
  Use: Precursor, Public and private leaderboard, RDKit, Reciprocal rank fusion (RRF),
  SMILES, Tandem mass spectrum (MS/MS), Tautomer, timsTOF, Ranker. That is 9.

## c06 — quiz — section `closing`, layout `standard`
- title: `Check yourself`.
- lead: six questions; click an answer to see why it is right or wrong.
- quiz block with 7 questions:
  1. "What does MRR@25 reward most?" options ["Rank 1", "Rank 2", "Any rank up to 25", "The molecular mass"], answer 0, explain "Rank 1 earns 1.0; rank 2 earns 0.5; rank 25 earns 0.04."
  2. "Why did adding COCONUT roughly double the score?" options ["It trained a bigger model", "More correct structures became reachable", "It kept more peaks", "It shortened the runtime"], answer 1, explain "A structure that is missing from the catalogue always scores zero."
  3. "On the 300-molecule held-out set, what share of wrong rank-1 answers had the correct structure's formula?" options ["7.6%", "44%", "92.4%", "100%"], answer 2, explain "Most wrong leaders were isomers, so mass alone could not separate them."
  4. "What does the team's engine do?" options ["Generates molecules from scratch", "Ranks candidates by fragment evidence", "Only predicts the molecular formula", "Looks up structures online"], answer 1, explain "It retrieves mass matches, then ranks them with 47 fragment features and 25 models."
  5. "Which catalogue change lowered the public score?" options ["Adding COCONUT", "Adding LOTUS", "Adding PubChem to COCONUT", "Using 47 features"], answer 2, explain "PubChem lowered COCONUT from 0.276 to 0.197; its chemistry did not match the test set."
  6. "Where did the team's engine sit in the final submission?" options ["It was the only candidate source", "It was one of two candidate sources inside a public pipeline", "It was a post-processing rule only", "It was training data only"], answer 1, explain "It replaced the second candidate source; the public main source stayed."
  7. "The 7.55M-parameter spectrum-to-SMILES transformer got how many unseen molecules right?" options ["0 of 150", "141 of 150", "75 of 150", "150 of 150"], answer 0, explain "It got the formula right for 141 of 300 queries, but no unseen structure was correct."

## c07 — references — section `closing`, layout `standard`
- title: `References`.
- lead: the sources cited by the report.
- references block: copy all 11 references from the report, exactly, including the URLs
  in references 1, 8 and 10 if present. Keep the numbers 1 to 11.

## c08 — closing — section `closing`, layout `closing`
- title: `Retrieval and Ranking for Molecule Identification`.
- subtitle: `Thank you. Questions?`
- lead: one sentence inviting the reader to explore the interactive charts.
- byline: the four authors, short form.
- links: [{"label": "GitHub repository", "href": "https://github.com/sakusaku-akarinrin/dm2026-casmi26-final-report"}, {"label": "Live presentation", "href": "https://dm2026-casmi26-final-report.vercel.app"}]

Write the JSON now. Valid JSON, no markdown fences, 20 slides, no em dashes.
