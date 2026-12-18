'use strict'

// Each entry is matched at most once per sentence.
const rules = [
  ['opening', 35, /在(?:当今|如今|这个)[^。！？\n，,]{0,18}(?:时代|今天|世界里)|\bin today['’]s (?:fast[- ]paced |rapidly (?:changing|evolving) |digital |modern )*(?:world|era|landscape)\b/iu,
    '模板开场', '从具体事件或变化写起。'],
  ['filler', 25, /众所周知|不难发现|值得(?:注意|一提)的是|毋庸置疑|不可否认的是|\b(?:it is (?:important|worth) (?:to note|noting) that|needless to say|as we all know)\b/iu,
    '多余引导', '试着删掉这段引导语，直接给出判断。'],
  ['hype', 30, /前所未有|颠覆性|革命性|划时代|无限可能|\b(?:unprecedented|game[- ]chang(?:er|ing)|revolutionary|limitless possibilities)\b/iu,
    '夸张措辞', '给出比较对象和依据，或降低语气。'],
  ['vague', 25, /深刻(?:地)?改变|至关重要|重要意义|举足轻重|发挥着?重要作用|\b(?:plays? (?:a|an) (?:vital|crucial|important) role|profoundly (?:changing|transforming)|of paramount importance)\b/iu,
    '笼统判断', '说清谁受到了影响，具体发生了什么。'],
  ['buzz', 30, /赋能|抓手|降本增效|协同增效|全面提升|\b(?:unlock (?:the )?(?:full )?potential|drive innovation|leverage synergies|seamless integration)\b/iu,
    '抽象术语', '换成具体动作和可以观察的结果。']
]

function analyze(text) {
  if (typeof text !== 'string') throw new TypeError('Expected a string')
  const sentences = []
  const seen = new Map()
  // Keep decimal points and domains together. Newlines end a sentence.
  const breaks = /[。！？!?]+|\.+(?=\s|$)|\r?\n|$/gu
  let cursor = 0
  for (const match of text.matchAll(breaks)) {
    const end = match.index + match[0].length
    const raw = text.slice(cursor, end)
    cursor = end
    const value = raw.trim()
    const key = value.toLowerCase().replace(/\s+/gu, ' ').replace(/[。！？!?.]+$/u, '')
    if (!/[\p{L}\p{N}]/u.test(key)) continue
    const start = end - raw.trimStart().length
    const issues = []
    for (const [id, points, pattern, label, hint] of rules) {
      const hit = pattern.exec(value)
      if (hit) issues.push({id, points, label, hint, evidence: hit[0], start: start + hit.index})
    }
    if (key.replace(/[^\p{L}\p{N}]/gu, '').length >= 8) {
      if (seen.has(key)) {
        issues.push({id: 'repeat', points: 100, label: '重复句',
          hint: '与第 ' + seen.get(key) + ' 句相同，检查能否合并。', evidence: value, start})
      } else seen.set(key, sentences.length + 1)
    }
    const score = Math.min(100, issues.reduce((sum, item) => sum + item.points, 0))
    sentences.push({text: value, start, score, issues})
  }
  const total = sentences.reduce((sum, s) => sum + s.score, 0)
  return {score: sentences.length ? Math.round(total / sentences.length) : null, sentences}
}

if (typeof module !== 'undefined') module.exports = {analyze}
