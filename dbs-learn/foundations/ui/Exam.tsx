import { useState } from 'react'
import { CheckCircle2, CircleAlert, ClipboardCheck, RotateCcw } from 'lucide-react'
import { lessons } from '../course/content'
import { load, store } from '../course/progress'
import { EXAM_QUESTIONS, PASS_SCORE, cleanExam, examFor, passedExam, scoreExam, type ExamState } from '../course/exam'
import { Rich } from './Lesson'

const letter = (i: number) => String.fromCharCode(65 + i)
export const loadExam = (): ExamState => cleanExam(load<unknown>('assessment', null)) ?? { attempt: 0, answers: null }

/** The status line for the course map's record card. */
export function examStatus(e: ExamState) {
  const score = scoreExam(e)
  if (score === null) return `${EXAM_QUESTIONS} questions from every module`
  return (passedExam(e) ? 'Passed' : 'Not passed') + ` · ${score} of ${EXAM_QUESTIONS}`
}

export function Exam() {
  const [state, setState] = useState(loadExam)
  const questions = examFor(state.attempt)
  const [picked, setPicked] = useState<(number | null)[]>(() => state.answers ?? questions.map(() => null))
  const submitted = state.answers !== null
  const score = scoreExam(state)
  const save = (next: ExamState) => {
    setState(next)
    store('assessment', next)
  }
  const answered = picked.filter((p) => p !== null).length
  return (
    <div className="exam">
      <section className="card practical" aria-label="Final assessment">
        <div className="eyebrow plain">
          <ClipboardCheck size={14} /> {EXAM_QUESTIONS} questions · pass with {PASS_SCORE}
        </div>
        {submitted && score !== null && (
          <div className={'feedback' + (passedExam(state) ? '' : ' retry')} role="status">
            {passedExam(state) ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
            <div>
              <b>{passedExam(state) ? 'Assessment passed' : 'Assessment not passed'}</b>
              <p>
                {score} of {EXAM_QUESTIONS} correct; {PASS_SCORE} are needed. Each answer is marked below with the reason, and the lesson to revisit.
              </p>
            </div>
          </div>
        )}
        <ol className="quiz">
          {questions.map((q, qi) => {
            const lesson = lessons.find((l) => l.id === q.lessonId)!
            const right = picked[qi] === q.answer
            return (
              <li key={q.lessonId + q.q}>
                <p className="question">
                  <Rich text={q.q} />
                </p>
                <div className="answers">
                  {q.options.map((o, oi) => {
                    const mark = submitted ? (oi === q.answer ? ' right' : picked[qi] === oi ? ' wrong' : '') : ''
                    return (
                      <button key={o} aria-pressed={picked[qi] === oi} className={mark} disabled={submitted} onClick={() => setPicked((p) => p.map((x, k) => (k === qi ? oi : x)))}>
                        <span>{letter(oi)}</span>
                        <Rich text={o} />
                      </button>
                    )
                  })}
                </div>
                {submitted && (
                  <div className={'feedback' + (right ? '' : ' retry')}>
                    {right ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
                    <div>
                      <b>{right ? 'Correct' : 'Not this one'}</b>
                      <p>
                        <Rich text={q.why} /> <a href={'#/lesson/' + lesson.id}>Revisit: {lesson.title}</a>
                      </p>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        <div className="row">
          {submitted ? (
            <button
              className="btn"
              onClick={() => {
                const next = { attempt: state.attempt + 1, answers: null }
                save(next)
                setPicked(examFor(next.attempt).map(() => null))
                window.scrollTo(0, 0)
              }}
            >
              <RotateCcw size={15} /> Start again with new questions
            </button>
          ) : (
            <>
              <button className="btn primary" disabled={answered < EXAM_QUESTIONS} onClick={() => (save({ ...state, answers: picked }), window.scrollTo(0, 0))}>
                <ClipboardCheck size={15} /> Submit answers
              </button>
              <span className="note">
                {answered} of {EXAM_QUESTIONS} answered
              </span>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
