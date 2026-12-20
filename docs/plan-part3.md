# Part 3 slide plan — Results and current progress

Read `docs/content-system.md`, then `source/report.txt`, then this plan. Write ONLY
`src/content/part3.json` with 9 slides, in this order. Do not touch any other file.

This part covers Section III of the report: the two progress reports and the final
round, plus the public/private leaderboard story. The reader is a beginner. Use the
report's numbers exactly. No em dashes or en dashes.

## r01 — how to read results — section `results`, layout `standard`
- title: `How to read the results`.
- lead: not every number measures the same thing. Three evaluation settings appear in
  the report, and they are not interchangeable.
- steps (3):
  1. Development score: measured locally on molecules from the training data. The
     correct structure is almost always among the candidates, so this measures ranking
     quality, not reach. Development sets changed over time and are only comparable
     within the same experiment.
  2. Public leaderboard: MRR@25 on part of the hidden test set. One molecule moving
     from rank 2 to rank 1 can change the score by several thousandths.
  3. Private leaderboard: the held-out part of the test set used for final standings.
     Rerunning the same configuration can move the score by around 0.01.
- callout warn: do not compare a development score with a leaderboard score, and do
  not trust a public difference much smaller than 0.01.

## r02 — Progress Report 1 — section `results`, layout `split`
- title: `Progress Report 1: a small, honest gain`.
- lead: the first system retrieved every structure within 20 ppm of the query's
  neutral mass and ranked them with a LightGBM model built on eight mass features.
- bullets: the eight features used mass error and measurement counts only; on the same
  500 development molecules, pure mass error scored 0.250 and LightGBM scored 0.256;
  the gain was 0.006, too small to be conclusive; the public mass-error baseline
  scored 0.107. That public submission ordered test candidates by mass error only, so
  it does not measure the LightGBM model.
- viz `results-bars` with unit "MRR@25", max 0.3, categories ["Mass error", "LightGBM"],
  one series "Development" values [0.250, 0.256], reference { label: "Public mass-error
  baseline", value: 0.107 }, highlight 1. Caption: 500 development molecules.

## r03 — Progress Report 2 — section `results`, layout `split`
- title: `Progress Report 2: the catalogue doubles the score`.
- lead: the team replaced the eight mass features with 47 fragment features and added
  external structures from COCONUT and PubChem to the candidate catalogue.
- bullets: adding COCONUT doubled the public score from 0.138 to 0.276; five model
  stacks instead of one added only 0.002; PubChem alone scored 0.154; adding PubChem
  on top of COCONUT lowered the score to 0.197.
- viz `results-bars` with unit "MRR@25", max 0.32, categories ["Training only",
  "+ COCONUT", "+ COCONUT (5 stacks)", "PubChem only", "+ COCONUT and PubChem"],
  one series "Public" values [0.138, 0.276, 0.278, 0.154, 0.197], highlight 1.
  Caption: Table II of the report.

## r04 — standalone final — section `results`, layout `split`
- title: `Final round: the engine standing alone`.
- lead: adding the natural-product database LOTUS to COCONUT raised the standalone
  engine to its best public score.
- bullets: the engine alone reached 0.289 on the public leaderboard; its private score
  was 0.237; the COCONUT gain also held on the private leaderboard (0.149 to 0.239);
  more structures were not always better, as the later PubChem result shows.
- viz `results-bars` with unit "MRR@25", max 0.35, categories ["Public", "Private"],
  one series "Engine alone" values [0.289, 0.237]. Caption: engine alone with COCONUT
  and LOTUS, Table III.

## r05 — inside the pipeline — section `results`, layout `split`
- title: `Final round: the engine inside a public pipeline`.
- lead: the strongest public pipeline scored 0.487. The team measured what happened
  when they removed its second candidate source, added their scorer instead, and then
  put their engine into the empty slot.
- bullets: removing the second source and adding the team's scorer lowered the pipeline
  from 0.487 to 0.376; putting the engine in the empty slot recovered 0.040, to 0.416;
  GLACIER ordering added another 0.013, for the final 0.429; on the private leaderboard
  the engine recovered most of the loss (0.322 to 0.350) and the final score was 0.339.
- viz `results-bars` with unit "MRR@25", max 0.55, categories
  ["Engine alone", "Pipeline unchanged", "+ our scorer, slot empty", "+ our engine",
  "+ GLACIER (final)"], series Public [0.289, 0.487, 0.376, 0.416, 0.429], Private
  [0.237, 0.358, 0.322, 0.350, 0.339], highlight 4. Caption: Table III.
- notes: the public pipeline is not the team's work; the 0.487 row is other people's
  pipeline unchanged.

## r06 — final table — section `results`, layout `standard`
- title: `The final table`.
- lead: five configurations, two leaderboards. The last row is the submission.
- table with caption "Final-round leaderboard results (MRR@25)", source "Report,
  Table III", columns ["Configuration", "Public", "Private"], rows exactly:
  - ["Our engine alone (COCONUT + LOTUS)", "0.289", "0.237"]
  - ["Public pipeline, unchanged (not ours)", "0.487", "0.358"]
  - ["Public pipeline + our scorer, engine slot empty", "0.376", "0.322"]
  - ["+ our engine in the slot", "0.416", "0.350"]
  - ["+ GLACIER ordering (final submission)", "0.429", "0.339"]
  highlightRows [4].
- callout: the final 0.429 is 0.053 above the same pipeline with that candidate source
  removed (0.376). Public and private scores differ for every stronger submission.

## r07 — the drop — section `results`, layout `split`
- title: `The leaderboard drop: 0.429 public, 0.339 private`.
- lead: the final submission lost 1,311 places when the private leaderboard was
  revealed. The drop was not specific to the team's method.
- bullets: the unchanged public pipeline fell from 0.487 to 0.358; public forks fell
  from 0.455 to 0.479 down to about 0.35; the team's standalone engine fell less, for
  example from 0.278 to 0.241 for the five-stack COCONUT version; only a few weak
  submissions rose slightly; the ranking of the large steps was preserved: the
  natural-product catalogue, the fragment features and the engine in the pipeline all
  remained clear gains.
- viz `noise-band` with pairs: Final submission 0.429 / 0.339; Unchanged public
  pipeline 0.487 / 0.358; Standalone five-stack COCONUT 0.278 / 0.241. rerun a 0.339,
  b 0.343. Caption: rerunning the same configuration gave private scores of 0.339 and
  0.343, so differences around 0.01 are close to the noise level.

## r08 — the arc — section `results`, layout `full`
- title: `The whole arc in one lane`.
- lead: every large step survived the move to the private leaderboard. Small public
  differences did not.
- viz `progress-arc` with milestones:
  1. Mass-only baseline, score "0.107", detail "Public leaderboard, ordering by mass
     error only."
  2. Progress Report 1, score "0.256 dev", detail "LightGBM with eight mass features
     on 500 development molecules; the public mass-only baseline was 0.107."
  3. Progress Report 2, score "0.276", detail "COCONUT plus 47 fragment features; five
     stacks instead of one added only 0.002."
  4. Engine alone, score "0.289", detail "Add LOTUS; the best standalone public score,
     0.237 private."
  5. Inside the pipeline, score "0.416", detail "Public pipeline plus the team's engine
     in the second candidate slot."
  6. Final submission, score "0.429 / 0.339", detail "Add GLACIER ordering; public and
     private final scores."
- caption: the LOTUS gain (about 0.013 public) and the GLACIER gain (about 0.013
  public) did not hold on the private leaderboard.

## r09 — what the score means — section `results`, layout `split`
- title: `What MRR@25 does and does not mean`.
- lead: MRR@25 is an average of per-molecule scores, not an accuracy rate.
- bullets: a molecule whose correct structure is absent from the top 25 contributes
  zero to the average; rank 1 contributes 1.0, rank 2 contributes 0.5, rank 25
  contributes 0.04; this is why the metric is dominated by rank 1; a score of 0.429
  does not mean 42.9% of molecules were solved; the public and private gap shows how
  noisy a partial test set can be. The report therefore says decisions should follow
  only differences clearly larger than the noise or confirmed on a held-out set.
- viz `mrr-explorer` with samples [1, 1, 2, 4, 8, 25, 0, 0]. Caption: an illustrative
  eight-query example; change the ranks to see the average move.

Write the JSON now. Valid JSON, no markdown fences, 9 slides, no em dashes.
