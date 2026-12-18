# Architecture · v0.2.0

Every entry point calls the synchronous, deterministic `analyze(text, options)` in [src/detector.ts](../src/detector.ts). No network calls, model files, persistence or runtime packages are required.

```text
browser editor / CLI / CommonJS / SlopBench
                  ↓
optional Markdown masking → sentence offsets
                  ↓
phrase rules → exact repetition → optional synonym check
                  ↓
sentence penalties → rounded mean → Report
```

## Boundaries

- Mask simple backtick spans, fenced blocks, quote lines and HTTP(S) URLs with equal-length spaces. This optional Markdown mode is a heuristic. Nested syntax, lazy continuations and multi-backtick spans can be misread. Exports retain original spans, including masked content.
- Split at newlines and Chinese or English terminal punctuation. Decimal points are retained. Detected sentence numbers start at 1. Source indices count UTF-16 units from 0.
- Each phrase rule contributes its first match. Custom rules are trusted application code. Supply bounded regexes without side effects and unique identifiers. Integer weights range from 0 to 100. A zero weight leaves the annotation visible.
- Exact repetition uses normalized case, whitespace and final punctuation, with an eight-letter-or-digit minimum. It has priority over synonym checks.
- The experimental path maps common Chinese and English synonyms to ordered concepts, drops selected function words and normalizes a few efficiency phrases. It compares exact concept sequences against the previous 32 eligible entries. It requires two distinct terms and a known concept. It skips common negations, numbers and sentences over 600 UTF-16 units. A match adds 60 points with a one-based relatedSentence. This high-precision design can miss reordered clauses, abbreviations and unseen synonyms. Modality changes may be meaningful even if a match fires.
- Cap each sentence at 100, then round the arithmetic mean. Empty input yields null. Flags are editorial prompts. No model confidence is inferred.

## Build and release

Use `npm ci`, `npm run build`, `npm test` and `npm run bench`. The compiler emits CommonJS and declarations into dist. The wrapper provides window.SlopDetector for direct file use. Commit detector.js and detector.d.ts alongside source changes. Verify a clean rebuild with `git diff --exit-code -- detector.js detector.d.ts`. Use [the publishing guide](../CONTRIBUTING.md) for Pages.

Future asynchronous embedding and LLM adapters should return separate evidence with model version, mode and coverage. Keep the synchronous API available when downloads fail or cloud processing is disabled.
