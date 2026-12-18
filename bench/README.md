# SlopBench · paraphrase pairs

Run `node bench/run.js` or `node bench/run.js path/to/pairs.json`. Each JSON row is [language, redundant, first sentence, second sentence]. Language must be zh or en. Use one sentence per field. The runner counts a hit when the second sentence triggers exact or synonym repetition. It reports counts, precision, recall, F1 and one-based error rows per language. Undefined ratios are null.

## v0.2.0 development baseline

The 20 original synthetic pairs were used during development. They have provisional labels, no independent human validation and no held-out split. Results are regression checks only.

| Language | TP | FP | TN | FN | Missed row |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chinese | 4 | 0 | 5 | 1 | 5 |
| English | 4 | 0 | 5 | 1 | 13 |

Row 5 uses a colloquial budget expression outside the vocabulary. Row 13 changes word order. Keep these misses visible when comparing future models.

## Annotation protocol

1. Collect original, consented or redistributable pairs. Record source group, genre, reuse permission and language separately. Strip identifying data before review.
2. Ask two reviewers independently whether dropping sentence B preserves the claim in A. Mark true only if B repeats A without adding a condition, number, example, attribution, qualification or changed polarity. Similar topics alone are insufficient.
3. Set ambiguous items aside for adjudication. Preserve disagreement counts and report agreement before consensus. Do not convert uncertain labels to false.
4. Split by source and paraphrase family before tuning. Lock the test set and retain the source map privately if necessary. Export each split as a separate JSON file. Never merge these fixtures into a reported independent test set.
