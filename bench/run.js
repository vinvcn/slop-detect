const {analyze} = require('..')
const fs = require('node:fs')
const rows = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : require('./fixtures.json')
if (!Array.isArray(rows) || !rows.length) throw Error('Expected non-empty pair list')
const groups = new Map()
for (const [index, row] of rows.entries()) {
  if (!Array.isArray(row) || row.length !== 4) throw Error('Invalid row ' + index)
  const [lang, expected, a, b] = row
  if (!['zh','en'].includes(lang) || typeof expected !== 'boolean' ||
    ![a,b].every(s => typeof s === 'string' && analyze(s).sentences.length === 1))
    throw Error('Invalid pair ' + index)
  const group = groups.get(lang) ?? {tp:0, fp:0, tn:0, fn:0, errors:[]}
  const result = analyze(a + '\n' + b, {semantic:true})
  const hit = result.sentences[1].issues.some(i => ['semantic','repeat'].includes(i.id))
  group[(hit === expected ? 't' : 'f') + (hit ? 'p' : 'n')]++
  if (hit !== expected) group.errors.push(index + 1)
  groups.set(lang, group)
}
const ratio = (a,b) => b ? a/b : null
for (const g of groups.values()) {
  g.precision = ratio(g.tp, g.tp+g.fp)
  g.recall = ratio(g.tp, g.tp+g.fn)
  g.f1 = ratio(2*g.tp, 2*g.tp+g.fp+g.fn)
}
console.log(JSON.stringify(Object.fromEntries(groups), null, 2))
