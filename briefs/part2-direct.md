You are revising the Methodology section of an interactive presentation for a complete beginner. Your job is a focused rewrite for directness and clarity. You did not write the current text, and the reader has said it is not direct or clear enough.

Workspace: /home/akane/Documents/Programming/dm2026-casmi26-final-report

Read these files first, in this order:
1. docs/content-system.md (schema, block types, viz contracts, writing rules)
2. source/report.txt (the only source of truth)
3. docs/plan-part2.md (the 11-slide plan and required facts)
4. src/content/part2.json (the current Methodology content you are rewriting)

Task: rewrite the prose in src/content/part2.json in place so every sentence is direct, concrete, and easy to parse. Edit only src/content/part2.json. Do not create or edit any other file. Do not write code.

What must stay exactly the same:
- The 11 slides, their ids, order, section, layout, kicker, and any event/byline fields.
- Every viz name and every viz prop (arrays, numbers, labels, stages, groups, config). Do not rename, reorder, add, or remove viz data.
- Block types and structure. Keep table columns and rows, stat values, glossary terms, quiz questions and answers, references, formulas.
- Every fact, number, unit, name, date, and claim. Use the report's numbers exactly. No invented facts.
- No em dashes or en dashes anywhere. No hype.

What to change: all prose fields (title, subtitle, lead, block paragraphs, bullets, step titles and texts, callout titles and texts, viz captions, table captions, stat labels and notes) so they read like direct instructions or direct statements of fact.

Directness rules:
1. Name the actor and the action. Say who does what: "The team ...", "The engine ...", "RDKit ...", "LightGBM ...". Do not hide the actor in passive voice or abstract nouns.
2. Use a concrete verb, not a vague one. Remove phrases like "does most of the work", "makes them comparable", "the question becomes", "cannot take shortcuts", "simple and wide enough", "unable to close the gap by tuning alone", "make it survive".
3. One idea per sentence. Most sentences should be 8 to 18 words; none over 25 words unless a list of technical values requires it.
4. Cut filler words and soft qualifiers: "actually", "really", "very", "quite", "exactly", "simply", "just", "well above", "a whole", "the idea is".
5. For procedures, start each step or bullet with an imperative verb: "Canonicalise...", "Drop...", "Keep...", "Merge...".
6. Titles must state the action or the finding, not a metaphor or a teaser. Remove "The idea:", "Make it survive", and similar framing.
7. Keep every technical term defined in plain words the first time it appears. Keep the short explanatory clauses only when they define a term or prevent a wrong reading.
8. Keep lists short and parallel. Delete a list item if it only repeats the title or the previous item.
9. Do not turn the slides into a wall of text. Aim for fewer, sharper sentences; stay within the schema's character limits.

Specific weak spots to fix (rewrite them; do not polish them):
- m01 title and lead use "The idea" and "a ranker decides which ones best explain".
- m02 lead says tools "do most of the work"; the table role text should start with a verb.
- m03 lead uses "The rule is simple and wide enough to gather"; step texts should be imperative and stripped of filler.
- m04 lead says cleaning "makes them comparable without changing what is being asked"; the bullet explaining the square root should state its effect directly.
- m05 lead uses "The largest single gain ... came from"; bullets should state what the team added and what it did.
- m06 lead ends with "the question becomes"; bullets should say what the kernel does in order.
- m07 lead ends with "so the model cannot take shortcuts"; state directly which inputs the model sees and does not see.
- m08 lead is a long definition of learning to rank; cut it to the minimum needed and make each bullet an action or a setting.
- m09 lead uses "targets that exact problem"; state what GLACIER does and when.
- m10 lead is a story about November and tuning; state the score gap and the team's decision in two short sentences.
- m11 title says "make it survive"; state the packaging/rerun requirement directly.

After rewriting, verify the JSON parses and run: node scripts/validate-content.mjs
Then reply with a short report: confirm only src/content/part2.json changed, list any slide where you cut a fact because it was duplicated, and confirm every number was preserved.
