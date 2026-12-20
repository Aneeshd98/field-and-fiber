import test from 'node:test'
import assert from 'node:assert/strict'
import { exportLists, FILE_VERSION, validateLists } from '../src/app/progressFile'
import { PROGRESS_FILE as VAGUS } from '../vagus/app/progress'
import { PROGRESS_FILE as FOUNDATIONS, CODE_FORMAT } from '../foundations/course/progress'
import { lessons as foundationLessons } from '../foundations/course/content'
import { lessons as vagusLessons } from '../vagus/course/content'

for (const spec of [VAGUS, FOUNDATIONS]) {
  test(`${spec.name}: a progress file round-trips and drops unknown ids`, () => {
    const first = spec.lists.done.known[0]
    const stored: Record<string, unknown> = { done: [first, 'no-such-lesson', first] }
    const file = exportLists(spec, (k) => stored[k], new Date('2026-12-20T00:00:00Z'))
    assert.equal(file.app, spec.app)
    assert.equal(file.version, FILE_VERSION)
    assert.deepEqual(file.progress.done, [first])
    const back = validateLists(spec, JSON.parse(JSON.stringify(file)))
    assert.ok('progress' in back)
    assert.deepEqual(back.progress.done, [first])
  })

  test(`${spec.name}: files from another app, a newer version or with bad lists are refused`, () => {
    assert.ok('error' in validateLists(spec, null))
    assert.ok('error' in validateLists(spec, { app: 'other-lab', version: 1, progress: {} }))
    assert.ok('error' in validateLists(spec, { app: spec.app, version: FILE_VERSION + 1, progress: {} }))
    assert.ok('error' in validateLists(spec, { app: spec.app, version: 1, progress: { done: 'cells' } }))
  })
}

test('the progress specs know every lesson of their course', () => {
  assert.deepEqual([...VAGUS.lists.done.known].sort(), vagusLessons.map((l) => l.id).sort())
  assert.deepEqual([...FOUNDATIONS.lists.done.known].sort(), foundationLessons.map((l) => l.id).sort())
})

test('the Neuro Foundations progress code covers every lesson once, in course order', () => {
  assert.deepEqual(CODE_FORMAT.orders[CODE_FORMAT.version], foundationLessons.map((l) => 'l:' + l.id))
})
