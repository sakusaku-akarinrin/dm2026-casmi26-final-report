You are editing one slide, m10, in src/content/part2.json of the presentation at /home/akane/Documents/Programming/dm2026-casmi26-final-report. Do not touch any other file or slide. No em or en dashes. Use only facts from source/report.txt.

Read docs/content-system.md, source/report.txt (Section II-A especially), and the current m10 in src/content/part2.json.

Problem: slide 25 (m10) shows the public pipeline in an interactive map, but it never states in plain words what a pipeline is or what the public pipeline does from start to finish. A first-time reader sees stages but does not get the overall definition.

Rewrite the m10 lead and bullets so a beginner can answer three questions after reading the slide text alone:
1. What is a pipeline? Define it in one direct sentence: an end-to-end program that turns a test spectrum into a ranked list of candidate structures.
2. What does the public pipeline do? State the order in one or two direct sentences: it produces two candidate lists for each test molecule, merges them with reciprocal rank fusion, reorders the merged list with its own models and rank-1 rules, and writes the top 25 candidate structures as SMILES. It is a strong public Kaggle pipeline built by other authors.
3. What did the team change? State that the team replaced the pipeline's second candidate source with its own engine (40 ranked candidates), replaced the pipeline's neural scorer with an equal-weight average of the public scorer and its own, and trained a larger version of that scorer (width 320, 4 layers, 8 attention heads).

Keep these exact facts and numbers: strongest public notebooks scored around 0.48 in November, team's engine 0.289, second source, 40 ranked candidates, top 25, RRF, width 320, 4 layers, 8 attention heads. Do not change any viz name, viz props, stage data, ids, kicker, layout, caption numbers, notes, or block order. You may edit the m10 viz caption and title if needed for directness, but keep the map data intact.

Keep it short enough to fit the slide: total lead at most 3 sentences, bullets at most 4 short bullets, each under 110 characters if possible. Start bullets with concrete subjects or verbs.

After editing, run node scripts/validate-content.mjs and reply with the new m10 lead and bullets.
