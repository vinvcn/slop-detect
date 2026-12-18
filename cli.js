#!/usr/bin/env node
'use strict'
const {readFileSync} = require('node:fs')
const {analyze} = require('./detector')
const usage = 'Usage: slop [--json] [--semantic] [--markdown] [--fail-on 1..100] [FILE|-]'
function run(args) {
  const options = {}
  let file, threshold = 101, json = false
  while (args.length) {
    const arg = args.shift()
    if (arg === '--help' || arg === '-h') { console.log(usage); return 0 }
    if (arg === '--json') json = true
    else if (arg === '--semantic') options.semantic = true
    else if (arg === '--markdown') options.markdown = true
    else if (arg === '--fail-on') {
      threshold = Number(args.shift())
      if (!Number.isInteger(threshold) || threshold < 1 || threshold > 100) throw Error(usage)
    } else if (file || (arg.startsWith('-') && arg !== '-')) throw Error(usage)
    else file = arg
  }
  if ((!file || file === '-') && process.stdin.isTTY) throw Error(usage)
  const report = analyze(readFileSync(file && file !== '-' ? file : 0, 'utf8'), options)
  if (json) console.log(JSON.stringify(report, null, 2))
  else {
    console.log('Slop score', report.score === null ? 'N/A' : report.score + '/100')
    report.sentences.forEach((s, i) => {
      for (const issue of s.issues) console.log('#' + (i + 1), issue.label, issue.evidence, issue.hint)
    })
  }
  return report.score === null ? 2 : Number(report.score >= threshold)
}
try { process.exitCode = run(process.argv.slice(2)) }
catch (error) { console.error(error.message); process.exitCode = 2 }
