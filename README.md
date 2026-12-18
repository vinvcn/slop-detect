# Slop Detector

An open-source **Chinese and English prose linter** for catching AI slop, filler phrases, vague claims and repeated sentences. Review each match in context with a local browser editor, Node.js CLI or JavaScript API. No dependencies, accounts or API keys.

[Try the editor](https://vinvcn.github.io/slop-detect/) · [中文使用指南](README.zh-CN.md) · [Download ZIP](https://github.com/vinvcn/slop-detect/archive/refs/heads/main.zip) · [MIT license](LICENSE)


[![Slop Detector highlighting Chinese clichés and listing editing suggestions](preview.png)](https://vinvcn.github.io/slop-detect/)

## What does it flag?

> In today’s fast-paced world, our revolutionary tools drive innovation.

The opening adds 35 points, “revolutionary” adds 30 and “drive innovation” adds 30. An editor could ask what changed, for whom and by how much. With supporting data, a rewrite might read “We cut build time from 42 seconds to 16 seconds.”

The score measures rule matches. It cannot identify AI authorship, verify facts or establish originality. Quotes and technical terms can trigger false positives. Paraphrases can evade matching.

## Quick start

Open [the editor](https://vinvcn.github.io/slop-detect/) or unzip the source and open `index.html` offline. Select **清空文稿** to clear the sample, paste your draft and select **查看标注** to highlight matches. The interface and suggestions are in Chinese. Text stays in the browser. JSON exports contain the draft.

### Command line

Use Node.js 18 or newer. No install step is needed.

```sh
git clone https://github.com/vinvcn/slop-detect.git
cd slop-detect
echo 'Needless to say, this is revolutionary.' | node cli.js
node cli.js --json README.md
node --test
```

Use `node cli.js --fail-on 50 draft.txt` to check a UTF-8 file in CI. Exit codes are 0 for success, 1 when the score reaches the threshold (1–100), and 2 for invalid arguments, unreadable input or no analyzable sentences. Omit the filename or use `-` to read stdin.

### JavaScript API

```js
const { analyze } = require('./detector')
const report = analyze('As we all know, the meeting starts at noon.')
console.log(report.score) // 25
console.log(report.sentences[0].issues[0].evidence) // As we all know
```

Sentence and issue offsets (`start`) are zero-based UTF-16 indices into the original string. Empty input returns a null score.

## Scoring

| Rule | Points per sentence |
| --- | ---: |
| Stock opening | 35 |
| Filler | 25 |
| Hype | 30 |
| Vague claim | 25 |
| Buzzwords | 30 |
| Repeated sentence | 100 |

Each category counts once per sentence. Sentence scores cap at 100. The document score is the rounded mean. Weights are hand-picked and uncalibrated. Repetition ignores case, extra whitespace and terminal punctuation, and requires at least eight letters or digits. Newlines split sentences. Abbreviations may lead to incorrect splits.

## Contributing

Send a [false positive or missed phrase](https://github.com/vinvcn/slop-detect/issues/new/choose) with a public example. See the [contribution guide](CONTRIBUTING.md), [security policy](SECURITY.md) and [changelog](CHANGELOG.md).

## New in v0.2.0

[Roadmap](ROADMAP.md) · [Architecture](docs/architecture.md) · [SlopBench](bench/README.md)

Try **同义改写** in the browser or run `echo 'Cut costs. Reduce expenses.' | node cli.js --semantic`. The opt-in synonym dictionary flags the second sentence for 60 points. It checks the last 32 eligible entries, skips numeric and common negative statements and misses many paraphrases. No embedding model is loaded. Add `--markdown` to mask simple code spans, fences, quotes and URLs.

```js
const { analyze } = require('./detector')
const options = {
  semantic: true, markdown: true,
  weights: { semantic: 45 },
  rules: [['fluff', 15, /world-class/i, 'Hype', 'Add a comparison.']]
}
console.log(analyze('Cut costs. Reduce expenses.', options))
```

Developers can rebuild with `npm ci && npm run build`. Commit generated JS and types. Run `npm test` and `npm run bench` before publishing.
