const {test} = require('node:test')
const assert = require('node:assert/strict')
const {spawnSync} = require('node:child_process')
const {analyze} = require('..')

test('empty or punctuation only', () => {
  assert.equal(analyze(' !？\n...').score, null)
  assert.throws(() => analyze(null), TypeError)
})
test('concrete comparison and decimal', () => {
  const r = analyze('加载时间从 3.5 秒降至 2 秒。Tests passed.')
  assert.equal(r.score, 0)
  assert.equal(r.sentences.length, 2)
})
test('Chinese example', () => {
  assert.equal(analyze('在当今快速发展的数字化时代，人工智能正在以前所未有的速度深刻改变着我们的工作和生活方式。').score, 90)
})
test('English, case insensitive, once per category', () => {
  assert.equal(analyze("In today's world, REVOLUTIONARY tools drive innovation at unprecedented speed.").score, 95)
})
test('cap before averaging', () => {
  assert.equal(analyze('众所周知，革命性抓手至关重要。昨日上线。').score, 50)
})
test('repetition and short replies', () => {
  assert.equal(analyze('We left at ten.\nWE LEFT AT TEN!').score, 50)
  assert.equal(analyze('好。好。').score, 0)
})
test('offsets survive emoji and CRLF', () => {
  const text = '  😀第一句。\r\n  众所周知，降本增效。'
  for (const s of analyze(text).sentences) {
    assert.equal(text.slice(s.start,s.start+s.text.length), s.text)
    for (const i of s.issues) assert.equal(text.slice(i.start,i.start+i.evidence.length),i.evidence)
  }
})
function cli(input,...args) {
  const fs = require('node:fs')
  const dir = fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'slop-'))
  const file = dir + '/input.txt'
  try {
    fs.writeFileSync(file, input)
    return spawnSync(process.execPath,[require.resolve('../cli'), ...args, file],
      {stdio:['ignore','pipe','pipe'], encoding:'utf8', timeout:5000})
  } finally {
    fs.unlinkSync(file)
    fs.rmdirSync(dir)
  }
}
test('CLI threshold is inclusive', () => {
  const r = cli('前所未有','--json','--fail-on','30')
  assert.equal(r.status,1)
  assert.equal(JSON.parse(r.stdout).score,30)
  assert.equal(cli('前所未有','--fail-on','31').status,0)
})
test('CLI invalid input', () => {
  assert.equal(cli('').status,2)
  assert.equal(cli('ok','--fail-on','0').status,2)
})
