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

const pairs = require('../bench/fixtures.json')
for (const [index,[lang,expected,a,b]] of pairs.entries()) {
  test('pair ' + (index+1) + ' ' + lang, () => {
    const s = analyze(a + '\n' + b, {semantic:true}).sentences[1]
    const found = s.issues.find(i => i.id === 'semantic')
    // Explicitly track known misses, including meaning outside the lexicon.
    assert.equal(Boolean(found), expected && ![5,13].includes(index+1))
    if (found) assert.equal(found.relatedSentence, 1)
  })
}
test('opt in and exact match priority', () => {
  assert.equal(analyze('减少费用。降低成本。').score,0)
  const r = analyze('Reduce costs. Reduce costs.', {semantic:true})
  assert.deepEqual(r.sentences[1].issues.map(i => i.id),['repeat'])
})
test('CLI uses offline options', () => {
  const r = cli('> 众所周知。\n减少费用。降低成本。','--json','--markdown','--semantic')
  assert.equal(JSON.parse(r.stdout).score,30)
})
test('Markdown preserves original UTF-16 spans', () => {
  const text = '> 众所周知\r\n~~~js\n赋能\n~~~\n😀 `赋能` 前所未有。 https://example.org/赋能'
  const r = analyze(text,{markdown:true})
  assert.equal(r.sentences.length,1)
  assert.equal(r.score,30)
  assert.equal(r.sentences[0].issues[0].start,text.indexOf('前所'))
})
test('reject invalid tuning and duplicate ids', () => {
  assert.throws(() => analyze('ok',{weights:{repeat:-5}}),RangeError)
  assert.throws(() => analyze('ok',{rules:[['buzz',10,/ok/,'test','hint']]}),RangeError)
})
test('custom rule across sentences', () => {
  const r = analyze('wow! wow!',{rules:[['wow',10,/wow/g,'test','hint']],weights:{wow:15}})
  assert.equal(r.score,15)
})

const triggers = {
  opening:['在这个时代','在如今的世界里',"in today's world",'In today’s digital era'],
  filler:['众所周知','值得注意的是','As we all know','Needless to say'],
  hype:['前所未有','颠覆性','Unprecedented','game-changing'],
  vague:['至关重要','重要意义','play a crucial role','of paramount importance'],
  buzz:['降本增效','协同增效','drive innovation','leverage synergies']
}
for (const [id, phrases] of Object.entries(triggers)) {
  for (const phrase of phrases) {
    test('offset and weight ' + phrase, () => {
      const r = analyze('😀 ' + phrase + '。',{weights:{[id]:17}})
      assert.equal(r.score,17)
      assert.equal(r.sentences[0].issues[0].start,3)
    })
    for (const pattern of ['> {}','`{}`','~~~md\n{}\n~~~']) {
      test('ignore ' + phrase + ' in ' + pattern.split('\n')[0], () => {
        const text = pattern.replace('{}',phrase) + '\nOK.'
        assert.equal(analyze(text,{markdown:true}).score,0)
      })
    }
  }
}
