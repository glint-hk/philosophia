import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { clue, makeQuiz, ROUND } from '../src/utils/quiz.js'
import { toMarkdown, toPlainText } from '../src/utils/copyFormats.js'

const concepts = JSON.parse(readFileSync(new URL('../public/concepts.json', import.meta.url)))

test('a clue never contains the name it asks for', () => {
  const clues = concepts.map(c => [c.name, clue(c)]).filter(([, text]) => text)
  assert.ok(clues.length > 250, `only ${clues.length} usable clues`)
  for (const [name, text] of clues) assert.ok(!text.toLowerCase().includes(name.toLowerCase()), name)
})

test('every question has four different options and includes the answer', () => {
  for (let i = 0; i < 50; i++) {
    const quiz = makeQuiz(concepts)
    assert.equal(quiz.length, ROUND)
    assert.equal(new Set(quiz.map(q => q.answer.name)).size, ROUND)
    for (const q of quiz) {
      assert.equal(new Set(q.options).size, 4)
      assert.ok(q.options.includes(q.answer.name))
    }
  }
})

test('only real quotations are copied in quotation marks', () => {
  const quoted = concepts.find(c => c.quoteBy === 'Edmund Burke')
  const summary = concepts.find(c => !c.quoteBy)
  assert.match(toPlainText(quoted), /“.+” — Edmund Burke/)
  assert.ok(!toMarkdown(summary).includes(`“${summary.quote}”`))
  assert.ok(toMarkdown(summary).includes(summary.quote))
})
