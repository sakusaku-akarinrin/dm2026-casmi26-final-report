You are adding a full feature dictionary to slide m07 (Step 5: score each candidate with 47 fragment-match features) in src/content/part2.json of the presentation at /home/akane/Documents/Programming/dm2026-casmi26-final-report. Do not touch any other file or slide. No em or en dashes. Do not invent facts.

Read these first:
1. docs/content-system.md
2. source/report.txt
3. /home/akane/.hermes/cache/documents/native-inputs/45edef4ecbe13ecf6e37dcd41027ab25480301ef2074164bcbadc8ed72c486e5/doc_1c6c23629429_message.txt (the reader's exact feature notes; this is your source for what to add)
4. the current m07 in src/content/part2.json

Task: expand the m07 `feature-anatomy` viz props so the slide lets a reader inspect every one of the 47 features. Keep the existing 4 groups, names and counts: 5 spectral scores, 5 spectral ranks, 5 mass/profile, 32 evidence summaries (8 measurements x 4 stats). Keep the existing lead and caption unless a small directness fix is needed. Keep the viz name, span and block order.

New group shape (all fields optional except name, count and items):
{
  "name": "...",
  "count": 5,
  "summary": "one or two direct sentences explaining the group",
  "items": [
    { "name": "exact_feature_name", "desc": "plain-language meaning from the reader's notes", "times": 1 }
  ],
  "stats": [ { "name": "mean", "desc": "typical support" }, ... ]
}

Content requirements:
- Group 1, spectral scores: list all 5 exact names (score_sqrt_baseline, score_linear_control, score_sqrt_idf_half, score_sqrt_idf, score_linear_idf_half) with their meanings from the reader's notes. In the group summary, explain square root versus linear intensity and what rarity (IDF) weighting does in one direct sentence.
- Group 2, spectral ranks: list all 5 exact names (rank_sqrt_baseline, rank_linear_control, rank_sqrt_idf_half, rank_sqrt_idf, rank_linear_idf_half). Put the shared explanation in the group summary: a score's meaning shifts with pool size and peak count, while the rank inside the query's own pool is scale-free and says whether the candidate is the leader or an also-ran. Keep item descriptions very short or omit them.
- Group 3, mass and profile: list all 5 exact names (mass_error_ppm_abs, profile_size, profile_complexity_two_cut, spectra_count, pool_size) with their meanings from the reader's notes. Keep the 0.75 discount for two-bond cuts and the at most 3 spectra per adduct detail.
- Group 4, evidence summaries: list all 8 measurement names (matched_fraction, sqrt_explained, linear_explained, top5_matched, high_mz_explained, rare_explained, largest_unmatched, strong_explained) with their meanings. Set "times": 4 on each item because each measurement is summarised four ways. Add a stats array with all four summaries and their meanings: mean = typical support, max = best support, min = worst support, std = consistency. Do not write 32 separate items; 8 items x times 4 is the count. In the group summary, state that each measurement is summarised across the query's spectra by mean, max, min and std.
- Counts must still sum to 47. Do not use the "(1/2)" fragment from the reader's notes.
- Make descriptions plain and direct. Keep them concise enough to fit a single slide with clickable group tabs: about 10 to 22 words per item description, no more than 26 words.

After editing, run node scripts/validate-content.mjs and reply with the number of items in each group and confirmation that all 47 feature names/columns are covered.
