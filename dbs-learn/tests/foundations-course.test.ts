import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lessons, modules, moduleOf } from '../foundations/course/content'
import { diagramIds } from '../foundations/ui/Diagrams'

test('Foundations has seven modules following the book in chapter order', () => {
  assert.equal(modules.length, 7)
  assert.equal(new Set(modules.map((m) => m.id)).size, modules.length)
  const chapters = lessons.map((l) => l.chapter)
  assert.deepEqual(chapters, [...chapters].sort((a, b) => a - b), 'lessons run in chapter order')
  assert.equal(new Set(chapters).size, chapters.length, 'one lesson per chapter')
})

test('every lesson is complete and its checkpoint is well formed', () => {
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length)
  for (const l of lessons) {
    assert.match(l.id, /^[a-z0-9-]+$/, l.id)
    assert.ok(l.body.length >= 3, `${l.id}: at least three paragraphs`)
    assert.ok(l.takeaways.length >= 3, `${l.id}: takeaways`)
    assert.ok(l.terms.length >= 5, `${l.id}: at least five flashcards`)
    assert.equal(new Set(l.terms.map((t) => t.term)).size, l.terms.length, `${l.id}: no duplicate terms`)
    assert.ok(l.quiz.length >= 4, `${l.id}: at least four checkpoint questions`)
    for (const q of l.quiz) {
      assert.ok(q.answer >= 0 && q.answer < q.options.length, `${l.id}: "${q.q}" answer in range`)
      assert.equal(new Set(q.options).size, q.options.length, `${l.id}: "${q.q}" options distinct`)
      assert.ok(q.why.length > 20, `${l.id}: "${q.q}" explains its answer`)
    }
    if (l.diagram) assert.ok(diagramIds.includes(l.diagram), `${l.id}: diagram ${l.diagram} exists`)
    assert.equal(moduleOf(l.id).lessons.includes(l), true)
  }
})

test('every diagram is used by a lesson', () => {
  const used = new Set(lessons.map((l) => l.diagram).filter(Boolean))
  for (const id of diagramIds) assert.ok(used.has(id), `${id} is shown somewhere`)
})
