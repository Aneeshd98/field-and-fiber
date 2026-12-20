import test from 'node:test'
import assert from 'node:assert/strict'
import { validateCourse, COURSE_FILE_VERSION } from '../src/app/courseFile'
import { decode, encode } from '../src/app/progressCode'
import { lessons as fLessons, modules as fModules } from '../foundations/course/content'
import { CODE_FORMAT as F_CODE, COURSE as F_COURSE } from '../foundations/course/progress'
import { EXAM_QUESTIONS, cleanExam, examFor, passedExam, scoreExam } from '../foundations/course/exam'
import { COURSE as V_COURSE } from '../vagus/app/progress'
import { CASES, caseSeed, cleanAssessment } from '../vagus/course/assessment'

test('the Foundations progress code lists every lesson, in course order', () => {
  assert.deepEqual(F_CODE.orders['1'], fLessons.map((l) => 'l:' + l.id))
  const some = ['l:' + fLessons[0].id, 'l:' + fLessons[20].id]
  const r = decode(F_CODE, encode(F_CODE, some))
  assert.ok('ids' in r)
  assert.deepEqual(r.ids, some)
})

test('the Foundations exam draws fifteen questions, at least two from every module, the same for the same attempt', () => {
  const a = examFor(0)
  assert.equal(a.length, EXAM_QUESTIONS)
  for (const m of fModules) assert.ok(a.filter((q) => m.lessons.some((l) => l.id === q.lessonId)).length >= 2, m.id)
  assert.deepEqual(examFor(0), a)
  assert.notDeepEqual(examFor(1), a)
})

test('the exam score comes from the answers, so a stored pass cannot be forged', () => {
  const qs = examFor(3)
  const right = { attempt: 3, answers: qs.map((q) => q.answer) }
  assert.equal(scoreExam(right), EXAM_QUESTIONS)
  assert.ok(passedExam(right))
  const wrong = { attempt: 3, answers: qs.map((q) => (q.answer + 1) % q.options.length) }
  assert.equal(scoreExam(wrong), 0)
  assert.equal(cleanExam({ attempt: 3, answers: [1, 2] })?.answers, null)
  assert.equal(cleanExam('nope'), null)
})

test('course files for Vagus Lab and Foundations round-trip and refuse other apps', () => {
  for (const spec of [V_COURSE, F_COURSE]) {
    const file = { app: spec.app, version: COURSE_FILE_VERSION, progress: { done: [spec.lessonIds[0], 'gone', spec.lessonIds[0]], passed: spec.moduleIds.slice(0, 1) } }
    const r = validateCourse(spec, file)
    assert.ok('progress' in r, spec.app)
    assert.deepEqual(r.progress.done, [spec.lessonIds[0]])
    assert.deepEqual(r.progress.passed, spec.moduleIds.slice(0, 1))
    assert.ok('error' in validateCourse(spec, { ...file, app: 'subthalamic-lab' }))
    assert.ok('error' in validateCourse(spec, { ...file, version: COURSE_FILE_VERSION + 1 }))
    assert.ok('error' in validateCourse(spec, { ...file, progress: { done: 'x' } }))
  }
})

test('a stored Vagus assessment keeps only results for this attempt’s subjects, in order', () => {
  const answers = { emg: '0.5', hr: '1', breath: '9' }
  const ok = cleanAssessment({ attempt: 2, results: [{ seed: caseSeed(2, 0), answers }, { seed: caseSeed(2, 1), answers }] })
  assert.equal(ok?.results.length, 2)
  const off = cleanAssessment({ attempt: 2, results: [{ seed: caseSeed(1, 0), answers }] })
  assert.equal(off?.results.length, 0)
  assert.equal(cleanAssessment({ attempt: -1, results: [] }), null)
  assert.ok(CASES >= 2)
})
