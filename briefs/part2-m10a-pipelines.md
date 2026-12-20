You are adding one new Methodology slide to src/content/part2.json in the presentation at /home/akane/Documents/Programming/dm2026-casmi26-final-report. Edit only that file. Do not touch any other file or slide. No em or en dashes. Use only facts from source/report.txt.

Read these first: docs/content-system.md, source/report.txt, docs/plan-part2.md, and the current src/content/part2.json.

Why: the reader says slide 25 (current m10) explains the public pipeline too briefly. They need to know what the pipelines are and what each one does. The report describes two: the team's own engine, and the public Kaggle pipeline it was placed inside. The public pipeline is reference [8], guhongbin, "casmi26-v589-alex0484-extlib," Kaggle notebook, 2026.

Insert one new slide immediately BEFORE the current slide with id "m10". Use id "m10a", section "method", layout "full", kicker "METHOD · 10". Then change the kicker of the current m10 from "METHOD · 10" to "METHOD · 11" and the kicker of m11 from "METHOD · 11" to "METHOD · 12". Do not change anything else about m10 or m11.

New slide shape:
{
  "id": "m10a",
  "section": "method",
  "layout": "full",
  "kicker": "METHOD · 10",
  "title": "The two pipelines: what each one does",
  "lead": "A pipeline is an end-to-end program that turns a test spectrum into candidate structures. The team built its own engine, then placed it inside a separate public pipeline written by other Kaggle authors.",
  "blocks": [
    {
      "type": "viz",
      "viz": "pipeline-compare",
      "span": "full",
      "title": "Team engine and public pipeline",
      "props": { "pipelines": [ ...two pipeline objects... ] },
      "caption": "The public pipeline produces two candidate lists per molecule, merges them with RRF, reorders the merged list, and writes the top 25. The team replaced the second source with its own engine."
    }
  ],
  "notes": "One short speaker note explaining that the engine is the team's own code, while the public pipeline is a strong Kaggle notebook by other authors that the team plugged the engine into."
}

Each pipeline object has: id, name, subtitle, stages (5 or 6 items), input, output, footnote. Each stage has label, note and detail.

Order the pipelines with the public pipeline FIRST, because it is the one the reader asked about. Then the team's engine second.

Public pipeline object requirements:
- name: "Public pipeline"
- subtitle: state it was built by other Kaggle authors, cite the notebook "guhongbin/casmi26-v589-alex0484-extlib" [8], and give its unchanged public score 0.487.
- stages, in order (5):
  1. Main candidate source: note "public list 1". Detail: the public pipeline's own first source builds a candidate list for each test molecule; the report does not describe its method and the team left it unchanged.
  2. Second candidate source: note "team's engine takes this slot". Detail: the public pipeline normally builds a second list; the team replaced this source with its own engine, which returns 40 ranked candidates.
  3. RRF merge: note "k = 3; main 1; team 0.6; keep 40". Detail: reciprocal rank fusion scores each candidate from its rank in each list; k = 3, main list weight 1, team's list weight 0.6, keep the 40 best.
  4. Public reorder: note "forward models, neural scorer, rank-1 rules". Detail: the public pipeline reorders the merged list with forward spectrum models (they predict spectra from structures), a neural spectrum-to-structure scorer, and its own rules for rank 1.
  5. Top 25: note "written to the submission". Detail: the reordered top 25 candidate structures per molecule are written as SMILES strings to the submission file.
- input: "one test spectrum per molecule"
- output: "top 25 candidate structures, written as SMILES"
- footnote: the report does not describe the public pipeline's main source, forward spectrum models, neural scorer or rank-1 rules in detail; those parts belong to its authors.

Team's engine object requirements:
- name: "Team's engine"
- subtitle: state the team built it, its standalone public score is 0.289, and the team placed it in the public pipeline's second candidate slot.
- stages, in order (6):
  1. Candidate shortlist: note "neutral mass; ±20 ppm". Detail: convert precursor m/z and adduct to neutral mass, then keep every catalogue structure within ±20 ppm; the catalogue is training structures plus COCONUT and LOTUS.
  2. Clean peaks: note "1% floor; 128 cap; 0.04 Da". Detail: drop peaks below 1% of the base peak, keep at most 128, take the square root and normalise, then run ms_entropy at 0.04 Da minimum spacing.
  3. Fragments and 47 features: note "cut 1 or 2 of 24 bonds; 47 features". Detail: cut one or two of 24 bonds in each candidate to build a fragment profile, compare measured peaks with it, and compute 47 features per query-candidate pair.
  4. 25 models and RRF: note "5 stacks × 5 models; k = 60; keep 40". Detail: five stacks of five LightGBM LambdaRank models score the candidates; reciprocal rank fusion with equal weights and k = 60 merges the stacks and keeps the top 40.
  5. GLACIER reorder: note "same-formula candidates; [M+H]+ only". Detail: GLACIER predicts a spectrum for each same-formula candidate and reorders them; a candidate takes rank 1 only if its score is above 0.20 and 0.10 above the leader, and only [M+H]+ molecules are reordered.
  6. Return 40 candidates: note "one ranked list". Detail: the engine returns 40 ranked candidate structures per molecule to the public pipeline's second slot.
- input: "one test spectrum per molecule"
- output: "40 ranked candidate structures"
- footnote: the engine is the team's own retrieval and ranking code; GLACIER reorders same-formula candidates inside its own list.

Keep every detail direct and plain. Do not use the word "pipeline" without saying which one. Do not invent algorithm details for the public pipeline. After editing, run node scripts/validate-content.mjs and reply with the new slide id/position and the stage counts for both pipelines.
