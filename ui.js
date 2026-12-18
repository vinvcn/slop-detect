'use strict'
const $ = selector => document.querySelector(selector)
const editor = $('textarea')
const proof = $('#proof')
let report
function render() {
  const text = editor.value
  report = SlopDetector.analyze(text, {
    semantic: $('#semantic').checked,
    markdown: $('#markdown').checked
  })
  $('#score').textContent = report.score ?? '—'
  $('meter').value = report.score ?? 0
  $('#save').disabled = report.score === null
  $('#count').textContent = report.sentences.length + ' 句 · ' + Array.from(text).length + ' 字符'
  const notes = $('#notes')
  notes.replaceChildren()
  proof.replaceChildren()
  let cursor = 0, count = 0
  report.sentences.forEach((sentence, i) => {
    const sorted = [...sentence.issues].sort((a,b) => a.start - b.start || b.evidence.length - a.evidence.length)
    let mark
    for (const issue of sorted) {
      if (!proof.hidden && issue.start >= cursor) {
        mark = document.createElement('mark')
        mark.textContent = issue.evidence
        proof.append(text.slice(cursor, issue.start), mark)
        cursor = issue.start + issue.evidence.length
      }
      const target = mark
      count++
      const button = document.createElement('button')
      button.className = 'note'
      const heading = document.createElement('b')
      heading.textContent = '第 ' + (i+1) + ' 句 · ' + issue.label + ' +' + issue.points
      const hint = document.createElement('span')
      hint.textContent = '「' + issue.evidence + '」' + issue.hint
      button.append(heading, hint)
      button.onclick = () => {
        if (proof.hidden) {
          editor.focus()
          editor.setSelectionRange(issue.start, issue.start + issue.evidence.length)
        } else {
          proof.querySelector('.active')?.classList.remove('active')
          target.classList.add('active')
          target.scrollIntoView({block: 'center'})
        }
      }
      notes.append(button)
    }
  })
  if (!proof.hidden) proof.append(text.slice(cursor))
  $('#summary').textContent = count + ' 条批注'
  if (!count) notes.textContent = report.score === null ? '请输入文稿。' : '未命中当前规则。'
}
function edit(enabled) {
  editor.hidden = !enabled
  proof.hidden = enabled
  $('#title').textContent = enabled ? '编辑文稿' : '原文批注'
  $('#toggle').textContent = enabled ? '查看标注' : '编辑文稿'
  if (enabled) editor.focus()
  render()
}
function loadSample(text) {
  editor.value = text
  edit(!text)
}
$('#cn').onclick = () => loadSample('在当今快速发展的数字化时代，人工智能正以前所未有的速度深刻改变着我们的工作和生活方式。\n\n值得注意的是，新工具可以全面提升团队效率。\n\n上周，客服组用它整理了 320 条留言，平均处理时间从 12 分钟降到了 8 分钟。')
$('#en').onclick = () => loadSample("In today’s fast-paced world, our revolutionary tools drive innovation.\n\nLast month, we cut the build time from 42 seconds to 16 seconds.")
$('#clear').onclick = () => loadSample('')
$('#toggle').onclick = () => edit(editor.hidden)
$('#semantic').onchange = render
$('#markdown').onchange = render
$('#paraphrase').onclick = () => {
  $('#semantic').checked = true
  loadSample('我们需要提高工作效率。提升工作的效率非常重要。我们必须让工作变得更加高效。\n\n上周，团队将构建时间从 42 秒缩短到 16 秒。')
}
editor.oninput = render
$('#save').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)], {type:'application/json'}))
  link.download = 'slop-report.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
$('#cn').click()
