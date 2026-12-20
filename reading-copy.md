# CASMI 2026 final report — presentation reading copy

Text of all 55 slides, in order. Interactive charts are described by their captions.

---

## Slide 1: Retrieval and Ranking for Molecule Identification in the Enveda CASMI 2026 Competition

By the end of this walkthrough, you will understand how software predicts an unknown natural molecule's structure from its fragment weights, and why candidate coverage matters most.

Speaker note: This interactive deck explains the Enveda CASMI 2026 final report from scratch. No background in chemistry, mass spectrometry, or machine learning is assumed.

---

## Slide 2: One spectrum. 25 guesses. 400 molecules.

A charged (ionised) molecule is smashed apart, and its fragments are recorded as peaks called a spectrum. From those peaks, software must rank up to 25 candidate 2D structures for each of about 400 unpublished natural products.

- 2,539,608 — Training spectra (labelled examples across 11 libraries)
- ~400 — Test molecules (previously unpublished natural products)
- 25 — Ranked guesses (top candidate structures per molecule)
- 0.429 — Public MRR@25 (final submission ranking score)

> **Why this is hard:** Most test structures never appear in the training data, so memorisation fails. Worse, many completely different chemical structures share the exact same mass, so weighing the whole molecule cannot tell them apart.

Speaker note: Natural products are chemical compounds made by living organisms. Identifying unknown ones helps researchers discover new medicines and disease biomarkers, the stated goal of Enveda CASMI 2026.

---

## Slide 3: The project in four numbers

Submissions are scored by mean reciprocal rank at 25 (MRR@25), a ranking score from 0 to 1 where rank 1 earns 1.0 and rank 2 earns 0.5. The whole story fits in four scores.

- 0.107 — Mass-only baseline (public score using mass error alone)
- 0.289 — Team's engine alone (public score with COCONUT and LOTUS)
- 0.429 — Final public score (engine inside a strong public pipeline)
- 0.339 — Final private score (same submission on hidden private test)

- Adding external natural-product databases (COCONUT and LOTUS) supplied candidate structures that were missing from the training file.
- Replacing simple mass checks with 47 fragment-matching features helped the team's engine separate structures that share the same mass.
- Placing the engine inside a strong public pipeline reached 0.429 public (0.339 private). Two limits drove every step: reach and isomers.

Speaker note: The public leaderboard is computed on part of the hidden test set; the private leaderboard is the held-out part used for final rankings. MRR@25 is a ranking metric, not accuracy.

---

## Slide 4: How the report is built, and how this deck follows it

The final report uses a standard project structure. Click any section below to see its job and what you will take away from it.

[Interactive figure: outline-map] Report map
This deck follows the report's outline while adding plain-English background and definitions so the reader never needs the PDF.

Speaker note: Part 1 covers the opening, the competition assignment, and the chemistry background before Parts 2 and 3 examine the engine, results, and lessons.

---

## Slide 5: The assignment: identify a molecule from its wreckage

Enveda CASMI 2026 is a Kaggle code competition. Each test molecule is an unpublished natural product, and its tandem mass (MS/MS) spectrum is the only evidence.

- For about 400 test molecules, return up to 25 candidate structures as SMILES (text spelling out a 2D structure), ordered most to least likely.
- A guess counts as correct if its InChIKey14 (atom-connectivity ID) matches after tautomer canonicalisation, so 3D stereochemistry is ignored.
- As a Kaggle code competition, the submitted notebook is rerun on a hidden test set without internet access and within a 9-hour limit.
- Every candidate list must be built from the raw test spectra at run time, because the hidden test molecules are never shown beforehand.

> **Rank 1 carries the score:** The scoring metric rewards rank 1 heavily: placing the correct answer second instead of first cuts its contribution in half.

Speaker note: CASMI (Critical Assessment of Small Molecule Identification) began in 2012, ran until 2022, and was revived by Enveda on Kaggle in 2026. Tautomer canonicalisation standardises minor hydrogen shifts so equivalent 2D drawings match.

---

## Slide 6: What the machine is given

One row in the dataset is one measured spectrum: a precursor mass-to-charge ratio, an adduct, a peak list, and acquisition metadata.

- The training file contains 2,539,608 labelled spectra of 275,810 distinct chemical structures gathered from 11 spectral libraries.
- Each training row carries two labels: the true structure written as a SMILES string and its matching InChIKey14 connectivity key.
- Test rows provide the exact same spectrum measurements and instrument metadata, but omit both structure labels.

> **From precursor to formula:** The precursor m/z (mass-to-charge ratio) together with the adduct (the ion carrying the charge) gives the molecule's neutral mass, and therefore its likely molecular formula.

Table: Fields provided in each spectrum row
| Field | What it records | In test? |
| precursor m/z | Mass-to-charge ratio of the whole ion | Yes |
| adduct | Charge-carrying ion, e.g. [M+H]+ | Yes |
| peak list | Fragment m/z values and intensities | Yes |
| instrument type | Lab machine, e.g. timsTOF or Orbitrap | Yes |
| collision energy | Energy used to break the ion apart | Yes |
| SMILES label | True 2D structure as a text string | Train only |
| InChIKey14 label | 14-char connectivity ID for scoring | Train only |

Speaker note: A single molecule can have multiple spectrum rows if measured under different collision energies or adducts. Highlighted rows appear only in the training file.

---

## Slide 7: What the team must return

The submission file has one row per test molecule (its molecule_id), with up to 25 ranked SMILES strings.

1. **Group test spectra:** Collect all raw test spectra that belong to the same test molecule.
2. **Build a candidate list:** Retrieve structures matching the molecule's mass and rank them by peak evidence.
3. **Write top 25 SMILES:** Output up to 25 candidates in order, best guess first, as semicolon-separated SMILES.

> **Missing means zero:** A molecule whose correct structure is absent from the list scores zero, and the metric only checks the first 25 positions.

Scoring compares the first block of the International Chemical Identifier key (InChIKey14, which encodes atom connectivity) after tautomer canonicalisation. Different SMILES spellings of the same 2D graph still match, and 3D stereochemistry is ignored.

Speaker note: Stereochemistry is the 3D spatial orientation of atoms (like left and right hands). Because tandem mass spectra rarely distinguish mirror-image shapes, the competition evaluates 2D atom connectivity only.

---

## Slide 8: How the score works: mean reciprocal rank at 25

Each molecule earns 1/r if its correct structure appears at rank r (1 to 25), and 0 if it is absent from the top 25. The final score averages across all test molecules.

Formula: \mathrm{MRR@25} = \frac{1}{N}\sum_{i=1}^{N} \frac{1}{r_i} — Here r_i is the rank of the true structure for molecule i (contributing 0 if absent from the top 25) across N test molecules.

- Rank 1 earns 1.0, rank 2 earns 0.5, rank 4 earns 0.25, rank 25 earns 0.04, and anything missing from the top 25 earns 0.
- Dropping from rank 1 to rank 2 loses 0.50 points, far more than dropping from rank 5 to rank 25 (0.16 points).
- With roughly 400 test molecules, one molecule shifting from rank 2 to rank 1 changes the public score by several thousandths.

> **Rank 1 dominates the metric:** Because MRR@25 is dominated by rank 1, changes that mainly reorder ranks 2 to 25 barely move the final score.

[Interactive figure: mrr-explorer] MRR@25 interactive explorer
Illustrative eight-query example (0 means absent from the top 25). Change any rank to see how steeply rank 1 drives the average.

Speaker note: Try shifting one query in the widget from rank 2 to rank 1 versus shifting a query from rank 25 to rank 4: the first change moves the average much more.

---

## Slide 9: The rules that shape every design choice

The hidden-test rerun is not a formality; it dictates what databases, models, and code can actually be shipped.

- 9 hours — Runtime limit (full run took about 5 h 12 min)
- Offline — No internet (models and catalogues bundled locally)
- Hidden — Test rerun (visible test spectra are stand-ins)
- ~400 — Test molecules (scored end-to-end from raw spectra)

- Kaggle reruns the submitted notebook on a hidden test set with internet access disabled, so no live database lookups are possible.
- Every candidate list, feature, and ranking score must be generated from the raw test spectra during that single run.
- Anything computed ahead of time for the visible stand-in test molecules is useless on the hidden set (one early bug scored 0.087 for this reason).
- The team's final pipeline took about 5 hours 12 minutes of the 9 allowed, leaving limited room for slower models.

Speaker note: To satisfy the offline rule, the team packaged its engine, 25 trained models, candidate catalogue, and compiled C++ kernel as a local Kaggle dataset.

---

## Slide 10: The training data is two different worlds glued together

The training file combines Enveda's own library with ten public libraries, and the hidden test set looks much more like the first one.

- Enveda-180 has about 1.15 million spectra of about 183,000 mostly synthetic molecules, all on a timsTOF instrument with dense peaks (median 138).
- Ten public libraries add about 1.38 million spectra of about 95,000 molecules, mostly Orbitrap/QTOF, with median 20 peaks and mixed energy units.
- Only 1.4% of Enveda molecules also appear in the public libraries, so the two corpora cover largely separate sets of compounds.
- Most hidden test molecules (natural products measured on Enveda platforms) are absent from training, so external natural-product databases are needed.

[Interactive figure: corpus-tabs] Enveda-180 vs. ten public libraries
Comparison of Enveda-180 and the ten public libraries (11 libraries total; approximate report figures). Public libraries also use inconsistent collision-energy units.

Speaker note: timsTOF, Orbitrap, and QTOF are three types of mass spectrometer hardware. Even though Enveda-180 matches the test instrument better, keeping the public libraries still helped candidate coverage.

---

## Slide 11: Two bottlenecks: reach and isomer discrimination

The team treats molecule identification as retrieval and ranking. Such a system can fail in two very different ways.

- Reach: if the true structure is not in the candidate catalogue at all, no ranker can recover it and the molecule scores zero.
- Isomer discrimination: isomers are different structures sharing one molecular formula and identical mass, so mass alone cannot separate them.
- On a 300-molecule held-out set, 92.4% of a strong public pipeline's wrong rank-1 answers had the exact same formula as the correct structure.
- Only the pattern of broken fragment peaks carries the connectivity clues needed to tell isomers apart.

[Interactive figure: isomer-share] Share of wrong rank-1 guesses
On a 300-molecule held-out set, 92.4% of wrong rank-1 answers shared the true molecular formula. The mass-versus-fragment toggle is illustrative.

Speaker note: A held-out set is 300 molecules removed from the training data before training so the team could measure mistakes honestly.

---

## Slide 12: What the project teaches

Beyond chemistry, the report is a lesson in how to run a real data-mining project from start to finish.

- **1. Problem framing (Sec. I):** Frame a messy real task as retrieving matching candidates and ranking them with domain evidence.
- **2. Data cleaning (Sec. IV-A):** Inspect raw files and question shipped columns rather than trusting precomputed numbers blindly.
- **3. Evidence features (Sec. II-B, II-C):** Build a domain-matched catalogue, then engineer features that compare predicted fragments with peaks.
- **4. Ranking and fusion (Sec. II-D):** Use learning-to-rank models and rank fusion to combine candidate lists instead of one classifier.
- **5. Honest validation (Sec. IV-D):** Design local evaluation that matches the real competition, including structures missing from the catalogue.
- **6. Clear reporting (Sec. III to V):** Report honestly what worked, what failed, and which leaderboard gains stand above noise.

> **Where the gains came from:** The biggest gains came from better candidates and better fragment evidence, not from bigger machine learning models.

Speaker note: Each lesson maps directly to a section of the report and reappears in Parts 2 and 3 of this presentation.

---

## Slide 13: Mass spectrometry in one minute

A tandem mass spectrometer (MS/MS) weighs an intact molecule, breaks it apart by collisions, and weighs every charged piece.

- An ionised molecule (the precursor) is selected by its mass-to-charge ratio (m/z) before fragmentation.
- Collisions shatter chemical bonds inside the precursor, creating smaller charged fragment ions.
- The detector records each fragment's m/z and intensity (relative strength) as a list of peaks.
- Precursor m/z plus the adduct gives neutral mass and likely formula; fragment peaks reveal atom connectivity (3D stereochemistry is ignored).

[Interactive figure: spectrum-lab] Bond cuts explain fragment peaks
Simplified illustrative molecule, not a real spectrum. The team's engine cuts one or two bonds from a fixed selection of 24 bonds to predict fragment masses.

Speaker note: You can think of precursor mass as telling you which atoms are in the bag, while fragment peaks tell you which atoms were bonded together before the collision.

---

## Slide 14: Reading a spectrum: mass narrows the field

For each test molecule, the precursor m/z and adduct are converted into the molecule's neutral mass, taking charge and multimers into account.

- All catalogue structures within ±20 ppm (parts per million) of that neutral mass become candidates for the query.
- Because ppm is a relative error, a 300 Da (Dalton, a unit of molecular mass) molecule at ±20 ppm has a window of only about ±0.006 Da.
- Many isomers share the exact same mass and therefore pass through the ±20 ppm window together.
- Once mass narrows the catalogue to a shortlist, fragment peaks must separate the remaining isomers.

> **Adducts and multimers:** The adduct is the ion carrying the charge, for example [M+H]+ (a molecule plus one proton). Multimers where two molecules pair up, such as [2M+H]+, are handled too.

[Interactive figure: mass-window] Neutral mass and ±20 ppm window
The candidate scatter is illustrative, while the ±20 ppm rule is from the report: all catalogue structures within ±20 ppm of the neutral mass become candidates.

Speaker note: Because ±20 ppm is so narrow, getting the adduct and neutral mass right is essential before any ranking happens.

---

## Slide 15: The words you will need

Twelve core terms carry most of the report; the full glossary appears at the end of the deck.

- **Tandem mass spectrum (MS/MS):** A list of fragment m/z values and intensities recorded after breaking a charged molecule apart.
- **Precursor ion:** The intact, electrically charged molecule selected by m/z before collisions shatter it.
- **Adduct:** The ion carrying the charge on a molecule, such as [M+H]+ or the multimer [2M+H]+.
- **Neutral mass:** The molecule's uncharged mass, found from precursor m/z and adduct to narrow its formula.
- **ppm:** Parts per million, a tiny relative mass tolerance; ±20 ppm on 300 Da is about ±0.006 Da.
- **Isomer:** A different chemical structure that shares the exact same molecular formula and mass.
- **SMILES:** Simplified molecular-input line-entry system: text spelling out a molecule's 2D structure.
- **InChIKey14:** The first 14 characters of a standard chemical key, encoding 2D connectivity without 3D shape.
- **Candidate:** A catalogue structure whose neutral mass lies within ±20 ppm of the test molecule.
- **Retrieval:** Collecting a shortlist of matching structures from a catalogue before ranking them.
- **Ranker:** A machine learning model that orders candidate structures from most to least likely.
- **MRR@25:** Mean reciprocal rank at 25: average of 1/rank for the true structure in the top 25, else 0.

> **Full glossary at the end:** If any term is still unclear as you continue, the closing glossary at the end of the deck repeats it with more detail.

Speaker note: With the assignment, rules, data, and vocabulary in place, Part 2 introduces the team's retrieval-and-ranking engine.

---

## Slide 16: Retrieve candidate structures, then rank them by fragments

The team solves molecule identification through retrieval and ranking. First, the engine collects matching-mass structures from a catalogue. Then its models score how well predicted fragments match the measured peaks.

[Interactive figure: pipeline-map] End-to-end inference pipeline
The team added three pieces to this public pipeline. It built the engine, added GLACIER reordering inside its list, and trained a neural scorer.

Speaker note: Many Kaggle authors built the rest of the public pipeline. Reciprocal rank fusion merges both candidate lists using ranks only, so the lists do not need a shared score scale.

---

## Slide 17: Tools, models, and databases used in the final system

The team built the final system from open chemistry tools, natural-product databases, and machine learning models. The report names each component in the table below.

Table: This table lists the tools, models, and data named in the report.
| Tool | Role |
| RDKit 2026.03.3 | Canonicalises SMILES strings into InChIKey14 keys |
| ms_entropy | Cleans peaks to enforce a 0.04 Da minimum spacing |
| C++ fragmentation kernel | Cuts one or two of 24 bonds and builds fragment profiles |
| LightGBM (LambdaRank) | Ranks candidates using the engine's 25 models in five stacks |
| Neural fingerprint scorer | Predicts a candidate's fingerprint from a measured spectrum |
| GLACIER | Predicts spectra to reorder same-formula isomers |
| COCONUT and LOTUS | Supply external natural-product structures |
| Reciprocal rank fusion | Merges ranked candidate lists using ranks only |
| Kaggle dataset and notebook | Packages the engine and its files for the offline rerun |

> **Team contributions vs. public pipeline:** Many Kaggle authors built the public pipeline. The team built the engine, added GLACIER reordering inside its list, and trained its own neural scorer.

Speaker note: RDKit applies the organisers' tautomer rules. COCONUT alone yields about 55.7 million fragment masses. Each LightGBM model uses 31 leaves, maximum depth 8, learning rate 0.05, and 200 boosting rounds. One neural model per stack predicts fingerprints from spectra. The final plugin scorer uses width 320, 4 layers, and 8 attention heads. The Kaggle dataset also bundles the compiled C++ kernel.

---

## Slide 18: Step 1: build each test molecule's candidate shortlist by mass

Before any ranking model runs, the engine builds a candidate shortlist for each test molecule. It selects every catalogue structure whose neutral mass matches the query.

1. **Canonicalise every structure:** Use RDKit 2026.03.3 and the organisers' tautomer rules to convert SMILES into InChIKey14, and keep one neutral, connected entry with positive exact mass.
2. **Compute neutral mass:** Convert each test precursor m/z and adduct (charge-carrying ion) into neutral mass. Account for ion charge and multimers such as [2M+H]+.
3. **Retrieve within ±20 ppm:** Keep every catalogue structure within ±20 parts per million (ppm) of that neutral mass as a candidate.
4. **Select up to three spectra:** Keep up to three spectra with the most peaks for each adduct of a molecule. Use those spectra as the ranking evidence.

> **Final catalogue and key terms:** The final catalogue combines the training structures with the COCONUT and LOTUS natural-product databases. Tautomer rules merge equivalent forms of a molecule. Multimers are two or more copies sharing one charge.

Speaker note: InChIKey14 is the first 14 characters of a molecule's International Chemical Identifier key. It encodes atom connectivity and ignores 3D stereochemistry. Canonicalising prevents a correct candidate from scoring zero because of a different SMILES spelling.

---

## Slide 19: Step 2: filter and rescale peaks before matching

Raw spectra contain hundreds of peaks with large gaps in intensity (peak height). The engine applies four cleaning steps in fixed order before comparing any spectrum.

- Drop peaks below 1% of the base peak (the tallest peak in the spectrum).
- Keep at most the 128 strongest remaining peaks.
- Take the square root of each intensity and normalise (rescale) the peak list to unit length.
- Run ms_entropy to enforce a 0.04 Da (dalton, atomic mass unit) minimum spacing between peaks.
- Square-rooting shrinks the largest peaks. Small fragment peaks carry most structural information and keep their weight in the score.

[Interactive figure: peak-cleaner] Interactive peak cleaning
This example uses a synthetic spectrum. The engine drops peaks under 1% of the base peak and keeps up to 128. It then square-roots, normalises, and runs ms_entropy at 0.04 Da.

Speaker note: The engine always applies these four steps in this order. Testing a higher floor, a 224-peak cap, or linear intensities gave no clear gain on a 300-molecule held-out set.

---

## Slide 20: Step 3: expand the catalogue with COCONUT and LOTUS

The team earned its largest score gain by expanding the candidate catalogue, not by changing the model. Most test structures do not appear in the training data.

- The team added COCONUT, an open natural-product database, doubling the standalone public score from 0.138 to 0.276.
- The team added LOTUS, a second natural-product database, raising the standalone public score to 0.289.
- The team also tested PubChem and metabolite databases (ChEBI, LIPID MAPS). They added mismatched chemistry and lowered the public score.
- COCONUT alone generates about 55.7 million fragment masses. The team therefore wrote the fragmentation step in C++ instead of Python.

> **Reach limits every ranker:** Any molecule missing from the catalogue scores zero. Adding matching natural-product structures raises the score even without changing the ranker.

- 275,810 — Training structures (These distinct molecules come from 11 training libraries.)
- COCONUT + LOTUS — Added databases (These open natural-product databases expand candidate reach.)
- ~55.7M — COCONUT fragment masses (COCONUT alone yields about 55.7 million fragment masses.)
- 1.4% — Overlap with public libraries (Only 1.4% of Enveda molecules also appear in the ten public libraries.)

Speaker note: Only 1.4% of Enveda-180 training molecules appear in the ten public libraries. External natural-product databases are therefore required to cover unpublished test molecules.

---

## Slide 21: Step 4: cut candidate bonds to predict fragment masses

The engine converts each candidate structure into a molecular graph (atoms linked by chemical bonds). A C++ kernel then cuts bonds to predict which fragment masses that candidate can produce.

- The C++ kernel cuts one or two bonds from a fixed selection of 24 bonds.
- The kernel records each piece's mass and whether it needed one cut or two cuts.
- The kernel collects those pieces into a fragment profile for every candidate structure.
- The engine compares the measured spectrum peaks against each candidate's fragment profile.
- Distinct fragment profiles separate isomers (different structures with one formula and mass) that mass alone cannot tell apart.

[Interactive figure: spectrum-lab] Interactive bond-breaking lab
This schematic shows a sample molecule, not a measured spectrum. Cut up to two bonds to mirror the C++ kernel, which cuts one or two of 24 bonds.

Speaker note: Isomers share the same atoms and total mass. Only atom connectivity, which determines how bonds break during collisions, separates them.

---

## Slide 22: Step 5: score each candidate with 47 fragment-match features

The engine computes 47 features (numerical inputs) for every query-candidate pair. The models see spectral-match, rank, mass, and evidence features only. They never see the candidate's SMILES, formula, or identity.

[Interactive figure: feature-anatomy] Anatomy of the 47 features
The four groups sum to 47 features (5 + 5 + 5 + 32). Every feature measures how well the candidate explains the spectrum.

Speaker note: IDF means inverse document frequency, a weighting method from text mining. It lowers the weight of peaks that appear in many spectra and carry little identifying signal. The 32 evidence summaries come from 8 measurements multiplied by 4 statistics: mean, maximum, minimum, and standard deviation.

---

## Slide 23: Step 6: rank candidates with 25 models in five stacks

The engine trains 25 models to order each molecule's candidates. In learning to rank, each molecule is one query with one correct structure.

[Interactive figure: stack-tree] Five stacks of five models (25 total)
Each of the five stacks combines two LambdaRank models, a 16-feature combiner, a 36-feature top-10 reorderer, and a neural fingerprint model.

- Train LightGBM (gradient-boosted decision trees) with LambdaRank to learn candidate order inside each query.
- Set each model to 31 leaves, maximum depth 8, learning rate 0.05 (step size per tree), and 200 boosting rounds (sequential trees).
- Split validation folds by molecule so none appears in both training and evaluation. Retrain the final models on all training molecules.
- Merge the five stacks with reciprocal rank fusion (equal weights, k = 60) and keep the top 40 candidates.

Speaker note: Splitting folds by molecule stops different spectra of the same compound from appearing in both training and evaluation. Retraining on all training molecules uses every labelled spectrum before the final submission.

---

## Slide 24: Step 7: GLACIER reorders same-formula candidates

Most wrong rank-1 answers are isomers of the true structure. After the engine ranks a molecule, GLACIER predicts spectra and reorders same-formula candidates.

- GLACIER is a published model that predicts each candidate's spectrum and scores its match to the measured peaks.
- A same-formula candidate takes rank 1 only if its GLACIER score exceeds 0.20 and beats the leader by 0.10.
- GLACIER orders the remaining candidates of that formula by their GLACIER scores.
- GLACIER requires an [M+H]+ spectrum (molecule plus one proton), so the engine reorders only [M+H]+ molecules.
- In the final run, GLACIER scored 11,996 candidates from 366 molecules in 307 seconds.

[Interactive figure: glacier-panel] Same-formula reordering with GLACIER
This schematic shows an illustrative example. GLACIER predicts a candidate's spectrum. A candidate takes rank 1 only above 0.20 and 0.10 ahead of the leader, on [M+H]+ molecules only.

Speaker note: GLACIER predicts spectra from structures, complementing the engine's bond-cutting features. Its 0.10 margin prevents a small score gain from overturning a strong leader.

---

## Slide 25: The two pipelines: what each one does

A pipeline is an end-to-end program that turns a test spectrum into candidate structures. The team built its own engine, then placed it inside a separate public pipeline written by other Kaggle authors.

[Interactive figure: pipeline-compare] Team engine and public pipeline
The public pipeline produces two candidate lists per molecule, merges them with RRF, reorders the merged list, and writes the top 25. The team replaced the second source with its own engine.

Speaker note: The engine is the team's own retrieval and ranking code. The public pipeline is a strong Kaggle notebook by other authors (guhongbin/casmi26-v589-alex0484-extlib [8]) that the team plugged the engine into.

---

## Slide 26: Step 8: place the engine inside the public pipeline

A pipeline is an end-to-end program that turns a test spectrum into a ranked list of candidate structures. Built by other authors, this strong public Kaggle pipeline produces two candidate lists per molecule and merges them with reciprocal rank fusion (RRF). It reorders that list with its own models and rank-1 rules, writing the top 25 structures as SMILES.

[Interactive figure: pipeline-map] Plugging the team's pieces into the public pipeline
The final pipeline uses the team's engine as its second candidate source and averages two neural scorers.

- Strongest public notebooks scored around 0.48 in November, versus 0.289 for the team's engine.
- The team replaced the pipeline's second source with its own engine (40 ranked candidates).
- The team replaced the pipeline's neural scorer with an equal-weight average of the public scorer and its own.
- The team trained a larger version of that scorer (width 320, 4 layers, 8 attention heads).

Speaker note: Attention heads are parallel sub-units that let a neural network weigh several peak relationships at once. Standardising scores within each molecule puts both neural scorers on the same scale before averaging.

---

## Slide 27: Step 9: package the engine for the offline 9-hour rerun

Kaggle reruns the submitted notebook on hidden test spectra with no internet access and a 9-hour limit. The team packages the engine, its 25 models, the catalogue, and the compiled C++ kernel as a Kaggle dataset.

- The public pipeline launches the team's engine as a separate process during the rerun.
- The engine rebuilds every candidate list and feature table from the raw test spectra at run time.
- If a molecule has no scored candidates, the engine orders its candidates by mass error.
- The engine runs in about 2 hours alone and about 4 hours 56 minutes inside the public pipeline.
- The full submission finishes in about 5 hours 12 minutes out of the 9 hours allowed.

> **Limited runtime headroom:** The full pipeline uses more than half of the 9-hour limit, restricting how much more the team can add.

[Interactive figure: runtime-gantt] Measured runtimes vs. 9-hour limit
This chart compares measured runtimes against Kaggle's 9-hour offline limit. The engine takes about 2 hours alone and about 4 h 56 min inside the pipeline. The full run takes about 5 h 12 min.

Speaker note: Packaging the engine, models, catalogue, and C++ kernel as a Kaggle dataset removes any need for internet access.

---

## Slide 28: How to read the results

Not every number in the report measures the same thing. Three evaluation settings appear in the results, and their scores are not interchangeable.

1. **Development score:** Local check on training molecules where the truth is almost always listed, measuring ranking not reach. Sets changed; compare only within one test.
2. **Public leaderboard:** MRR@25 (a top-25 ranking score) on part of the hidden test set. One molecule moving from rank 2 to rank 1 can shift the score by several thousandths.
3. **Private leaderboard:** The held-out part of the hidden test set used for final standings. Rerunning the exact same setup can still move this score by around 0.01.

> **Do not mix settings:** Do not compare a development score with a leaderboard score, and do not trust a public difference much smaller than 0.01.

Speaker note: Unless stated otherwise, scores in Section III are MRR@25 on the public leaderboard. Catalogue reach means whether the true molecule is present in the candidate list at all. The report also uses 300-molecule held-out sets removed from training data before training.

---

## Slide 29: Progress Report 1: a small, honest gain

The first system gathered all structures within 20 ppm (parts per million) of the query's neutral mass and ranked them using LightGBM, a tree-based ranker, on eight mass features.

- The eight features used only mass error and measurement counts, with no fragment peak information.
- On the same 500 development molecules, sorting by mass error alone scored 0.250 while LightGBM scored 0.256.
- The 0.006 improvement was too small to be conclusive, because structures with the same mass look identical to these features.
- The public leaderboard baseline scored 0.107, but it sorted test candidates by mass error only, so it does not measure LightGBM.

[Interactive figure: results-bars] Progress Report 1 (Table I)
MRR@25 on 500 development molecules (Table I), shown next to the 0.107 public mass-error baseline.

Speaker note: This first submission established a clean control on the public leaderboard. The gap between 0.250 locally and 0.107 on the public leaderboard reflects the difference between local training molecules and the hidden test set.

---

## Slide 30: Progress Report 2: the catalogue doubles the score

The team replaced the eight mass features with 47 fragment features and expanded the candidate catalogue with external molecules from COCONUT and PubChem.

- With training structures only and 47 fragment features, a single model stack scored 0.138 on the public leaderboard.
- Adding COCONUT, a public database of natural-product molecules, doubled the public score from 0.138 to 0.276.
- Using five model stacks (ensembles of ranking models) instead of one raised the COCONUT score to 0.278, a gain of only 0.002.
- Using PubChem (a general chemical database) alone scored 0.154 on the public leaderboard.
- Adding PubChem on top of COCONUT lowered the score from 0.276 to 0.197, showing that off-domain candidates can hurt ranking.

[Interactive figure: results-bars] Progress Report 2 (Table II)
Public leaderboard MRR@25 across candidate catalogues and model stack counts (Table II of the report).

Speaker note: The largest jump came from catalogue reach, not from larger models. Adding PubChem introduced similar-mass molecules unlike the natural-product test set that the ranker had not been trained to reject.

---

## Slide 31: Final round: the engine standing alone

Adding LOTUS, a second public natural-product database, on top of COCONUT raised the team's standalone engine to its best public leaderboard score.

- With training structures plus COCONUT and LOTUS, the standalone engine reached 0.289 MRR@25 on the public leaderboard.
- On the private leaderboard, the same standalone engine scored 0.237, and the extra LOTUS gain did not carry over.
- By contrast, the earlier COCONUT gain held on the private leaderboard too, rising from 0.149 to 0.239.
- More structures were not always better, as the PubChem result shows: extra molecules outside natural-product chemistry lowered scores.

[Interactive figure: results-bars] Standalone engine (Table III)
The team's engine alone with COCONUT and LOTUS (Table III of the report).

Speaker note: On its own, the team's engine improved the public score from the 0.107 mass-only baseline to 0.289. Adding ChEBI and LIPID MAPS to COCONUT and LOTUS also lowered the public score to 0.272.

---

## Slide 32: Final round: the engine inside a public pipeline

A strong public pipeline scored 0.487. The team measured what happened when they removed its second candidate source, added their neural scorer, and put their engine into the empty slot.

- Removing the second candidate source and adding the team's neural scorer lowered the public score from 0.487 to 0.376.
- Putting the team's engine into the empty slot recovered 0.040 on the public leaderboard, lifting the score to 0.416.
- Adding GLACIER (a model that reorders same-formula isomers by predicted spectra) added 0.013, reaching the final 0.429.
- On the private leaderboard, the engine recovered most of the loss (0.322 to 0.350), and the final submission scored 0.339.

[Interactive figure: results-bars] Final round configurations (Table III)
Public and private MRR@25 across the five final-round configurations (Table III of the report).

Speaker note: The public pipeline is not the team's work; the 0.487 public (0.358 private) row is other people's pipeline unchanged. On the private leaderboard, the team's engine came close to the public candidate source it replaced (0.350 versus 0.358).

---

## Slide 33: The final table

Five configurations across two leaderboards. The highlighted last row is the team's final submission.

Table: Final-round leaderboard results (MRR@25)
| Configuration | Public | Private |
| Our engine alone (COCONUT + LOTUS) | 0.289 | 0.237 |
| Public pipeline, unchanged (not ours) | 0.487 | 0.358 |
| Public pipeline + our scorer, engine slot empty | 0.376 | 0.322 |
| + our engine in the slot | 0.416 | 0.350 |
| + GLACIER ordering (final submission) | 0.429 | 0.339 |

> **Reading the table:** The final 0.429 is 0.053 above the same pipeline with that candidate source removed (0.376). Public and private scores differ for every stronger submission.

Speaker note: Row 2 is included only as a reference point and is not the team's own pipeline. Rows 4 and 5 build step by step on Row 3.

---

## Slide 34: The leaderboard drop: 0.429 public, 0.339 private

The final submission lost 1,311 places when the private leaderboard was revealed. The drop was not specific to the team's method.

- The unchanged public pipeline fell further, dropping from 0.487 on the public leaderboard to 0.358 on the private leaderboard.
- Public forks the team ran fell from 0.455 to 0.479 on the public leaderboard down to about 0.35 on the private leaderboard.
- The team's standalone engine fell less, for example from 0.278 to 0.241 for the five-stack COCONUT version.
- All stronger submissions scored lower on the private leaderboard; only a few weak ones, like the train-only catalogue, rose slightly.
- The order of large steps held: the natural-product catalogue, fragment features, and the engine in the pipeline all remained clear gains.

[Interactive figure: noise-band] Public to private shift and rerun noise
Rerunning the same configuration gave private scores of 0.339 and 0.343, so differences around 0.01 are close to the noise level.

Speaker note: The rerun difference (0.339 versus 0.343) likely came from GPU arithmetic, tie-breaking, and runtime-dependent steps in the pipeline. Because 0.01 is close to the noise level, the report cannot say that GLACIER made the final submission worse.

---

## Slide 35: The whole arc in one lane

Every large step survived the move to the private leaderboard. Small public differences did not.

[Interactive figure: progress-arc] Milestones from baseline to final submission
The LOTUS gain (about 0.013 public) and the GLACIER gain (about 0.013 public) did not hold on the private leaderboard.

Speaker note: The 0.256 figure from Progress Report 1 is a local development score on 500 training molecules and is not directly comparable with the leaderboard scores.

---

## Slide 36: What MRR@25 does and does not mean

MRR@25 (mean reciprocal rank at 25) is an average of per-molecule scores, not an accuracy rate.

- A molecule whose correct structure is absent from the top 25 contributes zero to the average.
- Rank 1 contributes 1.0, rank 2 contributes 0.5, and rank 25 contributes 0.04 (1 divided by the rank), so the metric is dominated by rank 1.
- A score of 0.429 does not mean 42.9% of molecules were solved, because lower ranks still add partial credit.
- The public and private gap shows how noisy a partial test set can be, where one molecule moving from rank 2 to rank 1 shifts the score.
- The report concludes that decisions should follow only differences clearly larger than the noise or confirmed on a held-out set.

[Interactive figure: mrr-explorer] MRR@25 explorer
An illustrative eight-query example (0 means absent from the top 25); change the ranks to see the average move.

Speaker note: Placing the right structure second instead of first halves its score from 1.0 to 0.5. That is why changes that mainly reorder ranks 2 to 25 have little effect on MRR@25.

---

## Slide 37: What actually moved the score

Five main levers and several small tuning changes were measured. The biggest gains came from better candidate structures and better fragment evidence, not bigger models.

Table: Measured levers, mixed development and leaderboard evidence
| Lever | Measured effect | Where |
| Candidate catalogue (COCONUT) | 0.138 to 0.276 public | Table II |
| 47 fragment features | 0.237 to 0.726 development | Section IV-C |
| Engine in the pipeline slot | +0.040 public | Table III |
| GLACIER ordering | +0.013 public, no gain private | Table III, Section IV-D |
| Five model stacks | +0.002 public | Table II |
| Deeper boosting, blends, rescue rules | about 0.01 or less each | Section IV-C |

> **Read the two settings separately:** Development scores and leaderboard scores measure different things. Local development tests ranking when the true structure is almost always listed, while the leaderboard also tests reach.

Speaker note: This table pulls together the measured gains from Tables II and III and Section IV-C. Most improvements targeted either reach (whether the true molecule is in the catalogue) or isomer discrimination (telling apart same-formula structures).

---

## Slide 38: A 2,400 ppm bug hid in a shipped column

Data exploration caught an error in precursor_error_ppm, the training column measuring how closely a molecule's measured mass matches its labelled structure and adduct (charge carrier).

- 52,460 training spectra (2.07% of the 2,539,608-row file) had wrong values in the shipped precursor_error_ppm column.
- Example: a formate adduct written [M+CH2O2]- was computed with one hydrogen too many, giving about 2,400 ppm instead of about 1.3 ppm.
- Organisers removed test spectra with inconsistent masses, so filtering training rows at 20 ppm (parts per million) looked like a natural clean-up.
- At that 20 ppm threshold, 44% of the flagged rows would actually have been good spectra and would have been thrown away.
- The team recomputed the error from the molecular formula and normalised adduct so a 20 ppm filter keeps them; leaderboard impact was not measured.

[Interactive figure: precursor-fix] Shipped vs. recomputed precursor error
Toggle shipped vs. recomputed error; the dot grid shows the 2.07% share. A 20 ppm filter would have discarded good spectra; leaderboard impact was not measured.

Speaker note: Parts per million (ppm) measures tiny relative mass differences. Recomputing the precursor error from the molecular formula and normalised adduct prevented a 20 ppm cleaning filter from discarding tens of thousands of valid training spectra.

---

## Slide 39: Preprocessing: three changes, no gain

After auditing the visible test data, the team tested three spectrum-cleaning tweaks on a 300-molecule held-out set and stopped when none of them helped.

- Visible test audit: every molecule had mass-window candidates, every adduct was known, and the two main adducts matched training peak counts.
- That audit showed the public pipeline handled the test format properly, giving no reason to alter how test spectra were cleaned.
- Three tweaks were tested on a 300-molecule held-out set: a higher intensity floor, a larger peak cap (224 instead of 128), and linear intensities.
- None gave a clear gain, and linear intensities (replacing square-root scaling) scored slightly worse because large peaks dominated small ones.
- Training only on Enveda timsTOF spectra dropped the leaderboard by 0.057: fewer structures hurt reach more than the closer instrument match helped.

> **Why the team stopped tuning preprocessing:** These changes only alter which peaks are kept, not how peaks are matched to candidate structures, and they add no missing candidates.

Speaker note: Earlier, square-rooting peak intensities and converting every structure to InChIKey14 (so different SMILES spellings still match) had already solved the main formatting issues. Because visible test spectra are stand-ins for the hidden ones, the audit only confirmed format handling.

---

## Slide 40: The catalogue lesson: chemistry must match the test

More candidate structures are not always better. The right structures are, and the ranker needs to train on the same kind of candidates it sees at test time.

- Training structures alone scored 0.138 public; adding COCONUT doubled this to 0.276, and that gain held on the private board (0.149 to 0.239).
- Adding LOTUS, a second natural-product database, raised the standalone public score to 0.289, though it did not raise the private score.
- Adding PubChem (a general chemical database) to COCONUT dropped the public score from 0.276 to 0.197.
- Adding the metabolite databases ChEBI and LIPID MAPS to COCONUT and LOTUS lowered the public score from 0.289 to 0.272.
- Mismatched databases added same-mass distractors unlike the test chemistry that the ranker had never seen in training.

[Interactive figure: results-bars] Standalone catalogue variants (public)
Public leaderboard MRR@25 for standalone catalogue variants. Natural-product libraries helped; general and metabolite libraries added unfamiliar distractors.

Speaker note: A molecule whose correct structure is missing from the catalogue always scores zero. Adding natural-product structures raised reach without flooding mass windows with unrelated synthetic or lipid structures.

---

## Slide 41: Features paid; bigger models did not

Replacing eight mass features with 47 fragment features targeted isomer discrimination (telling apart same-formula structures), and it worked. Heavier models added little.

- Breaking one or two bonds per candidate graph gave each isomer its own predicted fragments, lifting development MRR@25 from 0.237 to 0.726.
- Five stacks instead of one added only 0.002 public; deeper boosting, blends, and rescue rules for empty outputs added about 0.01 or less each.
- The team also tried a 7.55M-parameter transformer (a neural sequence model) generating SMILES via formula-constrained beam search.
- 141 of 300 queries received a candidate with the right formula, but 0 of 150 unseen molecules received the correct structure.
- Training loss stalled at 0.726 nats per token, suggesting it learned valid SMILES syntax rather than how fragment peaks dictate atom bonds.

> **Why model size hit a wall:** Models built on the same features cannot add evidence that the features lack. Since MRR@25 is dominated by rank 1, tweaks that mostly shuffle ranks 2 to 25 barely move the score.

[Interactive figure: transformer-viz] Direct SMILES generation experiment
The formula constraint did most of the work; none of the 150 unseen molecules got the right structure, so the team returned to retrieval.

Speaker note: Beam search keeps several top partial SMILES strings as the model generates characters step by step. Nats per token measures prediction uncertainty during training. Connecting atoms correctly is the same isomer problem that limits retrieval, so with a small compute budget the team returned to retrieval.

---

## Slide 42: The costly mistake: optimising a score that missed the task

The early local development set almost always contained the correct structure, so it measured ranking quality inside the catalogue but not whether the catalogue had the answer.

- Weeks of work pushed the local development score from 0.80 to 0.89 without producing any leaderboard gain.
- The exact same ranker that scored 0.856 on the local development set scored only 0.138 on the public leaderboard.
- Later, the team built held-out sets where some true structures were missing from the catalogue and treated their gains only as upper bounds.
- GLACIER reordering gained 0.035 on such an optimistic set, only 0.013 on the public leaderboard, and no gain on the private leaderboard.

[Interactive figure: optimism-trap] Local optimism vs. real leaderboards
Local sets that always contain the truth measure ranking only, not reach. Toggle tabs to compare the 0.856 vs. 0.138 gap and GLACIER gains.

Speaker note: GLACIER is a published model that predicts a spectrum from a candidate structure to reorder same-formula isomers. Treating local gains as upper bounds kept expectations grounded when moving to hidden test spectra.

---

## Slide 43: Integration failures that looked like results

Placing the engine inside the public pipeline exposed bugs that returned plausible but invalid scores. Each failure taught an operational rule for hidden-test reruns.

Table: Silent failures and what they taught
| Failure | Score | Lesson |
| Scorer silently failed (mismatched config) | 0.484 (fallback to public scorer) | A silent fallback is worse than a crash. |
| PubChem channel at test, not at training | 0.259 | Train and test must see the same candidates. |
| Reused files from visible test molecules | 0.087 | Rebuild every submission from raw test data. |
| Hard-coded paths or the 9-hour limit | Failed runs | Package paths and respect the runtime cap. |

> **Three rules for code-competition reruns:** Every submission must be rebuilt from the raw test data, training and prediction must see the same candidates, and a silent fallback is worse than a crash.

Speaker note: In a Kaggle code competition, the submitted notebook is rerun offline on hidden test spectra. Reusing precomputed files from visible test stand-ins broke on the hidden set (0.087), while a silent config mismatch masked itself by falling back to the public scorer (0.484).

---

## Slide 44: Public and private: the same story, lower numbers

All of the team's stronger submissions scored lower on the private leaderboard. Only a few weak runs, such as the training-only catalogue, rose slightly.

Table: Public and private scores
| Configuration | Public | Private |
| Final submission | 0.429 | 0.339 |
| Public pipeline, unchanged | 0.487 | 0.358 |
| Public forks the team ran | 0.455 to 0.479 | about 0.35 |
| Standalone five-stack COCONUT | 0.278 | 0.241 |

- Large steps kept their order: natural-product catalogues, fragment features, and placing the engine in the pipeline all stayed clear gains.
- Small public gains did not hold: both LOTUS and GLACIER added about 0.013 on the public board, yet disappeared on the private board.
- Rerunning the same setup gave 0.339 and 0.343 private (GPU arithmetic, tie-breaking, runtime steps), putting noise near 0.01 even there.
- Public scores use part of the test set, where one rank-2 to rank-1 move shifts MRR by thousandths; the report cannot call GLACIER harmful.

> **How to judge future changes:** Future decisions should follow only differences clearly larger than this roughly 0.01 noise level or confirmed on a held-out set.

Speaker note: The drop from 0.429 public to 0.339 private was not specific to the team's engine: the unchanged public pipeline fell further (0.487 to 0.358), while the standalone five-stack COCONUT engine fell less (0.278 to 0.241).

---

## Slide 45: What the project teaches about doing data mining

Six practical lessons from this competition that generalise to other machine learning and data mining projects.

- **1. Evaluation design is part of the method:** A local set that always contains the answer measures ranking only, not whether the system can reach the truth.
- **2. Reach comes first:** A missing structure scores zero no matter how strong the ranker is; check coverage before tuning models.
- **3. Candidate chemistry must match the test:** Bigger catalogues are not always better; unrelated databases add mass-matching distractors that hurt ranking.
- **4. Models cannot invent missing evidence:** The 47 fragment features drove isomer separation; deeper boosting, extra stacks, and blends added very little.
- **5. Silent failures look like results:** A mismatched config or stale test file can return a plausible score; a hard crash is safer than a silent fallback.
- **6. Small public differences are noise:** Public scores reflect a small test slice; trust held-out evidence and gains clearly larger than roughly 0.01.

Speaker note: All six lessons follow directly from measured outcomes in Sections III and IV. Good data mining relies as much on honest evaluation and domain-matched data as on model architecture.

---

## Slide 46: Three limitations

The report is explicit about what this retrieval-and-ranking system cannot do.

- **Candidate reach:** The system can only return structures already in its catalogues, so it cannot identify a molecule missing from them.
- **Isomers:** Structures sharing one molecular formula remain hard to separate, limiting how often the true answer reaches rank 1.
- **Runtime:** The full pipeline used about five of the nine permitted hours, which restricts how much more can be added.

- 3 — Limitations (reach, isomers, and runtime)
- ~5 h 12 m — Of 9 h used (full offline pipeline run)
- 25 — Candidates max (ranked SMILES per molecule)

> **Scope of the engine:** The engine is a strong ranker inside the reachable catalogue, not a generator of new structures.

Speaker note: These three limitations come directly from Section V-A of the report. Because Kaggle reruns the notebook offline under a strict 9-hour cap, every new stage must earn both its accuracy gain and its clock time.

---

## Slide 47: What the team would do next

Four directions from the report, all aimed directly at the two bottlenecks, honest evaluation, and the runtime cap.

1. **Use realistic held-out sets early:** Use larger held-out sets where some correct structures are absent from the catalogue as the main local measure from the start.
2. **Expand natural-product coverage:** Grow the catalogue with further natural-product sources and their close analogues instead of general chemical databases.
3. **Improve isomer separation:** Train a stronger model that predicts spectra from structures using data collected close to the test instrument.
4. **Replace and measure public pieces:** Replace more of the public pipeline components with the team's own and measure the contribution of each one separately.

> **Honest priorities:** The report's future work is clear about the real cost: better evaluation and better chemistry, not just more model capacity.

Speaker note: Each item in Section V-B directly targets a weakness observed during the competition: optimistic local validation, unreachable test structures, same-formula isomers, and shared credit inside the public pipeline.

---

## Slide 48: The verdict

The team improved its own methods from a mass-only baseline of 0.107 to 0.289, and the final combined pipeline reached 0.429 public and 0.339 private. The work is limited by reach, isomers, and runtime.

> The largest gains of our own engine came from adding relevant natural-product structures and fragment-based evidence, rather than from larger models. — Report, Section V

- 0.429 — Public final (combined pipeline MRR@25)
- 0.339 — Private final (final private leaderboard)
- 0.289 — Engine alone (up from 0.107 mass-only baseline)

Speaker note: The quote is copied directly from Section V of the report. On the private leaderboard, the standalone engine with COCONUT and LOTUS scored 0.237.

---

## Slide 49: Who did what

All four authors contributed equally to design, analysis, implementation, presentation materials, and the report. Each also had one main focus.

- Erik Andreasson (25%): Data exploration, cleaning, and report writing
- Napon Jirapakatawee (25%): Running experiments and video editing
- Diana Hudani Kisyono (25%): Feature engineering
- Plum Kaekeengam (25%): Data exploration and feature importance

Speaker note: Affiliations from the report: Erik Andreasson (Chalmers University of Technology and exchange student at National Tsing Hua University); Napon Jirapakatawee, Diana Hudani Kisyono, and Plum Kaekeengam (National Tsing Hua University).

---

## Slide 50: Five things to remember

If you forget everything else from the report, keep these five points.

1. **Retrieve by mass, rank by fragments:** The task is retrieval and ranking: find plausible structures by mass, then rank them by how well their fragments explain the peaks.
2. **Two bottlenecks govern the score:** Catalogue reach and same-formula isomers are the two bottlenecks that limit every submission.
3. **Catalogue chemistry must match the test:** The candidate catalogue was the largest single gain, and its chemistry had to match the natural-product test set.
4. **Features beat bigger models:** The 47 fragment features did the real work of separating isomers; bigger models and extra stacks added little.
5. **Trust held-out evidence and big effects:** Trust realistic held-out evaluations and large gains; small public leaderboard differences near 0.01 are noise.

Speaker note: These five takeaways capture the entire report from the competition setup through the final private-leaderboard reflection.

---

## Slide 51: Glossary: A to F

Plain-English definitions for the terms used in this deck (A to F). Filter by keyword or category.

- **Adduct:** The charged ion attached to a molecule during measurement, such as [M+H]+, needed to find its neutral mass.
- **Base peak:** The tallest (most intense) peak in a spectrum, used as the 100% reference when filtering out tiny peaks.
- **Candidate:** One possible 2D chemical structure retrieved from the catalogue whose neutral mass matches the query.
- **Catalogue:** The master list of known molecules (training structures plus natural-product databases) searched for candidates.
- **Collision energy:** The energy used to smash a precursor ion into fragments inside a mass spectrometer, shaping which peaks appear.
- **Development score:** A local MRR@25 score on training molecules where the answer is almost always listed, measuring ranking not reach.
- **Molecular fingerprint:** A compact numeric summary of a molecule's chemical substructures, predicted from a spectrum by a neural network.
- **Fragment profile:** The predicted set of piece masses a candidate molecule can form by cutting one or two of 24 selected bonds.
- **IDF (inverse document frequency):** A text-mining weight that lowers the influence of common fragment peaks shared by many different spectra.

Speaker note: Part 1 of the three-slide glossary covering key terms from A to F.

---

## Slide 52: Glossary: G to M

Plain-English definitions for the terms used in this deck (G to M). Filter by keyword or category.

- **InChIKey14:** The first 14 characters of an International Chemical Identifier, encoding atom connectivity while ignoring 3D shape.
- **Isomer:** A different chemical structure with the exact same molecular formula and mass, differing only in how atoms connect.
- **LambdaRank:** A training objective that teaches a model the right order of candidates within one query instead of absolute scores.
- **Learning to rank:** A machine learning setup that orders a list of candidates for a query so the relevant item appears near the top.
- **LightGBM:** A fast gradient-boosted decision tree library used by the team's engine to score and rank candidate structures.
- **MRR@25:** Mean reciprocal rank at 25: the true answer earns 1/r at rank r up to 25, and zero if missing from the top 25.
- **ms_entropy:** A software package used in spectrum cleaning to enforce a minimum 0.04 Da spacing between neighbouring peaks.
- **Multimer:** Two or more copies of a molecule bound in one ion, such as [2M+H]+, accounted for when computing neutral mass.
- **Neutral mass:** The exact mass of an uncharged molecule, computed from its measured precursor m/z and its adduct.
- **ppm:** Parts per million: a tiny relative mass-error unit. Catalogue structures within plus or minus 20 ppm match a query.

Speaker note: Part 2 of the three-slide glossary covering key terms from G to M.

---

## Slide 53: Glossary: N to Z

Plain-English definitions for the terms used in this deck (N to Z). Filter by keyword or category.

- **Precursor:** The intact charged molecule selected by its mass-to-charge ratio (m/z) right before collisions break it apart.
- **Public and private leaderboard:** Two hidden test slices: public scores show during the contest, while private scores decide the final standings.
- **Ranker:** A model that orders candidate structures from most to least likely based on how well they explain the spectrum.
- **RDKit:** An open-source chemistry toolkit (version 2026.03.3 here) used to canonicalise SMILES strings and compute masses.
- **Reciprocal rank fusion (RRF):** A rule that merges ranked lists using only item positions, avoiding the need for scores on the same scale.
- **SMILES:** Simplified molecular-input line-entry system: a single line of text that spells out a molecule's 2D structure.
- **Tandem mass spectrum (MS/MS):** A list of fragment peak masses and intensities recorded after selecting and breaking apart a precursor ion.
- **Tautomer:** A rapid rearrangement of hydrogen atoms and double bonds in a molecule, normalised by organiser rules before scoring.
- **timsTOF:** The mass spectrometer type used for all 1.15 million Enveda-180 training spectra, producing dense peak lists.

Speaker note: Part 3 of the three-slide glossary covering key terms from N to Z.

---

## Slide 54: Check yourself

Seven questions from the report. Click an answer to see why it is right or wrong.

Q1: What does MRR@25 reward most? — Rank 1 / Rank 2 / Any rank up to 25 / The molecular mass
Q2: Why did adding COCONUT roughly double the score? — It trained a bigger model / More correct structures became reachable / It kept more peaks / It shortened the runtime
Q3: On the 300-molecule held-out set, what share of wrong rank-1 answers had the correct structure's formula? — 7.6% / 44% / 92.4% / 100%
Q4: What does the team's engine do? — Generates molecules from scratch / Ranks candidates by fragment evidence / Only predicts the molecular formula / Looks up structures online
Q5: Which catalogue change lowered the public score? — Adding COCONUT / Adding LOTUS / Adding PubChem to COCONUT / Using 47 features
Q6: Where did the team's engine sit in the final submission? — It was the only candidate source / It was one of two candidate sources inside a public pipeline / It was a post-processing rule only / It was training data only
Q7: The 7.55M-parameter spectrum-to-SMILES transformer got how many unseen molecules right? — 0 of 150 / 141 of 150 / 75 of 150 / 150 of 150

Speaker note: All seven questions test core facts and numbers directly stated in the report.

---

## Slide 55: References

The eleven sources cited by the report, numbered 1 to 11.

[1] D. Healey, C. Krettler, T. Kind, M. Killian, S. Drake, E. DeBloois, I. Lightheart, Y. Gadiya, P. Simpson, D. Domingo-Fernandez, V. Colluru, A. Allen, W. Reade, and A. Oldacre, "Enveda CASMI 2026 - Molecule ID from mass spectra," Kaggle, 2026. [Online]. Available: https://www.kaggle.com/competitions/enveda-CASMI26-molecule-id-mass-spectra
[2] E. L. Schymanski and S. Neumann, "The Critical Assessment of Small Molecule Identification (CASMI): Challenges and solutions," Metabolites, vol. 3, no. 3, pp. 517-538, 2013.
[3] S. R. Heller, A. McNaught, I. Pletnev, S. Stein, and D. Tchekhovskoi, "InChI, the IUPAC International Chemical Identifier," J. Cheminformatics, vol. 7, art. 23, 2015.
[4] Enveda, "Enveda is launching the next AlphaFold contest. This time to solve the structures of 90% of biological molecules that no one can identify," Business Wire press release, Sep. 15, 2026.
[5] V. Chandrasekhar et al., "COCONUT 2.0: A comprehensive overhaul and curation of the collection of open natural products database," Nucleic Acids Res., vol. 53, no. D1, pp. D634-D643, 2025.
[6] A. Rutz et al., "The LOTUS initiative for open knowledge management in natural products research," eLife, vol. 11, art. e70780, 2022.
[7] G. Ke et al., "LightGBM: A highly efficient gradient boosting decision tree," in Adv. Neural Inf. Process. Syst., 2017, pp. 3146-3154.
[8] guhongbin, "casmi26-v589-alex0484-extlib," Kaggle notebook, 2026. [Online]. Available: https://www.kaggle.com/code/guhongbin/casmi26-v589-alex0484-extlib
[9] G. V. Cormack, C. L. A. Clarke, and S. Büttcher, "Reciprocal rank fusion outperforms Condorcet and individual rank learning methods," in Proc. ACM SIGIR, 2009, pp. 758-759.
[10] R.-X. Wang, R. Wang, and C. W. Coley, "GLACIER: Rethinking mass spectrum prediction as an object detection problem," in Adv. Neural Inf. Process. Syst., 2026, arXiv:2606.29161.
[11] S. Kim et al., "PubChem 2023 update," Nucleic Acids Res., vol. 51, no. D1, pp. D1373-D1380, 2023.

Speaker note: Complete bibliography from the report, including links to the Kaggle competition page [1], the public pipeline notebook [8], and the GLACIER arXiv identifier [10].

---

## Slide 56: Retrieval and Ranking for Molecule Identification

Press G to jump back to any section and explore the interactive spectrum, fusion, and leaderboard charts at your own pace.

Speaker note: Closing slide for the Enveda CASMI 2026 final-report interactive walkthrough.
