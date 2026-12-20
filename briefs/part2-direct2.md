You are doing a narrow second pass on the Methodology content. Only edit src/content/part2.json in /home/akane/Documents/Programming/dm2026-casmi26-final-report. Do not touch any other file. Do not change slide ids, order, layout, viz names, or viz props. Keep all numbers and facts exact, and no em or en dashes.

Read src/content/part2.json and source/report.txt.

Fix these specific problems:

1. The m02 table Role column is too clipped and has two inaccuracies.
   - "Neural fingerprint scorer" must say it predicts a candidate's molecular fingerprint from the measured spectrum. "Scores spectra" is wrong.
   - "Kaggle dataset and notebook" must say it packages the engine, its 25 models, the catalogue, and the compiled C++ kernel for the offline rerun. "Package engine, 25 models, and data offline" is ungrammatical and vague.
   - "LightGBM (LambdaRank)" must make clear the engine uses 25 models in five stacks, not one model.
   - "C++ fragmentation kernel" must say it cuts one or two of 24 bonds and builds fragment profiles.
   - Check the other rows too: each Role must be a short, grammatical, active phrase that states what the component does. Use plain words, not abbreviations such as "1/stack" or "heads" unless the term was already defined.

2. In m03 Step 1, the step title "Canonicalise every structure" is repeated at the start of the step text. Remove the repetition and start the text with the concrete tool action: use RDKit 2026.03.3 and the organisers' tautomer rules to convert SMILES into InChIKey14, and keep one neutral, connected entry with positive exact mass.

3. Scan the rest of the file for any sentence that is still a noun-heavy label rather than a direct statement (for example caption fragments, stat labels, or table captions). Rewrite only those in plain active wording. Do not rewrite sentences that are already direct.

After editing, run node scripts/validate-content.mjs and reply with the exact new m02 table rows and a one-line confirmation that no numbers changed.
