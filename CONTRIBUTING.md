# Contributing to Slop Detector

English and Chinese reports are welcome. Use invented or permissioned examples. Reports and JSON exports can contain full drafts, so remove private text before sharing.

1. Fork this repository and create a branch from main.
2. Open index.html locally. No dependency installation is required.
3. For rule changes, edit src/detector.ts and run `npm ci && npm run build` and add a positive case and a counterexample in test/detector.test.js. Check offsets with mixed Chinese and English text. Keep matching time bounded on long input.
4. Run `node --test` on Node.js 18+ and check the browser editor, highlights and JSON export if you changed the UI.
5. Explain the use case, expected score changes and false positives in your pull request. Update both READMEs when changing public behavior.

Keep the browser app offline-capable. Avoid telemetry, external fonts and remote inference. Discuss new scoring categories in an issue before changing weights.

## 参与贡献

欢迎用中文提交问题和 PR。请用自拟例句复现误报或漏报，删除文稿中的隐私信息。修改规则时同时提交命中和不应命中的测试，运行 `node --test`，并说明可能影响的场景。界面改动请检查手机布局、原文定位和 JSON 导出。

## Publishing

The live site is served from the root of the gh-pages branch. After testing main, run `sh scripts/publish.sh` from a clean checkout with push access. The script publishes only browser assets and the license. GitHub Actions examples in examples/workflows are inactive. To migrate to Actions, switch the Pages source to GitHub Actions and move the YAML files to .github/workflows with a workflow-authorized account.
