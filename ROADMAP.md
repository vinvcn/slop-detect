# Slop Detector roadmap

[Milestones](https://github.com/vinvcn/slop-detect/milestones) · [Architecture](docs/architecture.md) · [SlopBench](bench/README.md)

The goal is to help readers locate redundant prose and understand each flag. Keep basic checks offline, separate quality from authorship and show which checks actually ran. The week ranges are planning estimates for one developer. Evidence and usability determine releases.

| Target | Scope and completion criteria | Tracking |
| --- | --- | --- |
| v0.2.0 · week 1 | Strict TypeScript, configurable rules, Markdown masking, shared CLI and browser build. Pass 100+ regression cases, publish synthetic pairs and an opt-in bilingual synonym baseline. | [#1](https://github.com/vinvcn/slop-detect/issues/1), [#2](https://github.com/vinvcn/slop-detect/issues/2), [#3](https://github.com/vinvcn/slop-detect/issues/3) |
| v0.3.0 · weeks 2–3 | Gather 300 independent labels. Compare multilingual E5 embeddings against the baseline on unseen pairs. Measure latency, recall, false positives and peak memory. Add paragraph checks, worker execution, model cache and offline replay only after evaluation. | [#4](https://github.com/vinvcn/slop-detect/issues/4), [#5](https://github.com/vinvcn/slop-detect/issues/5) |
| v0.4.0 · week 4 | Add opt-in Ollama and OpenAI-compatible review, including DeepSeek. Require explicit consent, cost estimates, bounded chunks and exact source spans. Reject unsupported evidence. | [#6](https://github.com/vinvcn/slop-detect/issues/6) |
| v0.5.0 · week 5 | Localize editor and reports. Add accessible dimension views, TXT/Markdown import, Markdown export, side-by-side compression and optional local history with deletion. | [#7](https://github.com/vinvcn/slop-detect/issues/7) |
| v0.6.0 · week 6 | Ship selection and page review with minimal permissions. Test opt-in filters on X, Reddit, Zhihu and WeChat articles. Keep site overrides and undo controls. | [#8](https://github.com/vinvcn/slop-detect/issues/8) |
| v1.0.0 · weeks 7–8+ | Publish methodology, evaluation errors, bilingual tool pages and a stable API. Verify npm and browser distribution, licensing and clean installs. | [#9](https://github.com/vinvcn/slop-detect/issues/9), [#10](https://github.com/vinvcn/slop-detect/issues/10) |

## Evaluation and distribution

Grow toward 3,000 licensed examples across human and model writing of both quality levels, plus paraphrases and difficult negatives. Include technical, social, news, commercial, academic and personal writing. Reserve source-disjoint test sets. The eventual document-level targets are precision ≥85%, recall ≥75%, false-positive rate ≤10% on good prose and Spearman correlation ≥0.75 against independent human ratings. Report uncertainty and results by language and genre. Pair metrics cannot establish these targets.

Proposed penalty weights for full review are low information density 25%, redundancy 20%, lack of specificity 20%, boilerplate 15%, weak coherence 10% and limited insight 10%. Validate these before use. Do not substitute zero for missing dimensions. Keep scores from different modes separate.

Add useful standalone pages for repetition, filler and information density alongside benchmark results, methodology and extension instructions. Prioritize labeled evidence over traffic growth. Enable continuous builds when workflow permissions are available.
