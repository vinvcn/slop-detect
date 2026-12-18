# Slop Detector

[在线使用](https://vinvcn.github.io/slop-detect/) · [English](README.md) · [下载源码](https://github.com/vinvcn/slop-detect/archive/refs/heads/main.zip)

离线中英文校对工具。找出可删的套话、需要依据的形容词和重复句。网页、CLI 和 JavaScript API 共用同一组规则，无需联网或安装依赖。

**试一下**　解压后打开 [index.html](index.html)，点「清空文稿」并粘贴文本。点击批注可定位原文。导出的 JSON 包含原文，请留意分享范围。

> 在当今快速发展的数字化时代，人工智能正在以前所未有的速度深刻改变着我们的工作和生活方式。

这句话得 90 分。可以删去时代背景（35），为「前所未有」补上比较依据（30），再把「深刻改变」具体化（25）。例如，有工时记录时可以写成「上周，客服组用 AI 整理留言，平均处理时间从 12 分钟降到 8 分钟」。示例数字仅用于演示。

## 命令行

在项目目录用 Node.js 18 或更新版本运行。

```sh
echo '众所周知，这至关重要。' | node cli.js
node cli.js --json README.md
node cli.js --fail-on 50 article.txt
node --test
```

输入为 UTF-8 纯文本，省略文件或用 - 时读取标准输入。退出码 0 表示检测完成，1 表示达到指定阈值（1–100），2 表示参数、文件错误或没有可分析的句子。

## JavaScript

```js
const {analyze} = require('./detector')
const report = analyze('值得一提的是，项目周五上线。')
console.log(report.score) // 25
console.log(report.sentences[0].issues[0].evidence) // 值得一提的是
```

句子和命中项的 start 是相对于原字符串的 UTF-16 偏移量，从 0 开始。无有效句子时 score 为 null。

## 如何解读

| 每句规则 | 分值 |
| --- | ---: |
| 模板开场 | 35 |
| 多余引导 | 25 |
| 夸张措辞 | 30 |
| 笼统判断 | 25 |
| 抽象术语 | 30 |
| 前文出现过的相同句子 | 100 |

每类每句只计首次命中。单句封顶 100，全文取句子分数的算术平均并四舍五入。按换行、中英文问号、叹号、中文句号和后接空白或文末的英文句点切分。重复检测忽略大小写、连续空白差异和句末标点，要求至少 8 个字母、汉字或数字。

权重由人工设定，未经语料校准。分数衡量规则命中程度，不能推断作者身份、原创性或事实真伪。引用、修辞和专业术语可能误报，缩写可能导致误分句，改写和语义重复可能漏检。建议用批注辅助人工审稿。

## 贡献

在 [src/detector.ts](src/detector.ts) 修改规则，在 [测试](test/detector.test.js) 中加入一个应命中的例子和一个容易误报的反例。运行 node --test 后提交 PR，注明适用语境。请用自拟或已获授权的例句。

[MIT License](LICENSE)

## v0.2.0 新功能

点击网页的「同义改写」或执行 `echo '减少开支。降低成本。' | node cli.js --semantic`。实验模式在本地比较最近 32 个符合条件的句子，用同义词表归一化后比较词序。命中时后一句加 60 分，原句重复优先。跳过数字、常见否定表达和超过 600 个 UTF-16 单元的句子。未加载向量模型，词表之外的改写和语序变化可能漏检。

用 `--markdown` 忽略常见代码块、行内代码、引用行和网址。导出时仍可能保留这些原文。两个选项默认关闭。API 支持传入 `{semantic:true, markdown:true, weights:{semantic:45}}`。修改源码后运行 `npm ci && npm run build`，同时提交生成的 JS 和类型声明。

[路线图](ROADMAP.md) · [架构](docs/architecture.md) · [SlopBench 评测](bench/README.md)
