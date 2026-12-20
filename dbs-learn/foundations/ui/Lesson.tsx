import { useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, ClipboardCheck, Layers, ListChecks, RotateCcw } from 'lucide-react'
import { BOOK, lessons, type Lesson, type Question, type Term } from '../course/content'
import { Diagram } from './Diagrams'

const letter = (i: number) => String.fromCharCode(65 + i)

/** Course text with equilibrium potentials written E_K, E_Na and so on; shows the ion as a subscript. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/E_(Na|K|Cl|Ca)/)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i}>
            E<sub>{p}</sub>
          </span>
        ) : (
          p
        ),
      )}
    </>
  )
}

/** Flip through a lesson's terms: the term on the front, its meaning on the back. */
export function Flashcards({ terms, label = 'Flashcards' }: { terms: Term[]; label?: string }) {
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  if (terms.length === 0) return null
  const card = terms[i % terms.length]
  const go = (d: number) => {
    setFlipped(false)
    setI((n) => (n + d + terms.length) % terms.length)
  }
  return (
    <section className="card fcards" aria-label={label}>
      <div className="card-head">
        <div className="card-title">
          <span className="icon-tile">
            <Layers size={16} />
          </span>
          <h2>{label}</h2>
        </div>
        <span className="note mono">
          {(i % terms.length) + 1} / {terms.length}
        </span>
      </div>
      <div className="card-body">
        <button className={'flashcard' + (flipped ? ' flipped' : '')} onClick={() => setFlipped((f) => !f)} aria-live="polite">
          {flipped ? (
            <>
              <small>{card.term}</small>
              <span className="meaning">
                <Rich text={card.meaning} />
              </span>
            </>
          ) : (
            <>
              <span className="term">{card.term}</span>
              <small>Tap to reveal the meaning</small>
            </>
          )}
        </button>
        <div className="row">
          <button className="btn" onClick={() => go(-1)}>
            Previous
          </button>
          <button className="btn" onClick={() => go(1)}>
            Next card <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  )
}

/** The lesson checkpoint: every question must be right to complete the lesson. */
function Quiz({ quiz, done, onPass }: { quiz: Question[]; done: boolean; onPass: () => void }) {
  const [picked, setPicked] = useState<(number | undefined)[]>(() => quiz.map(() => undefined))
  const [checked, setChecked] = useState(false)
  const right = quiz.map((q, i) => picked[i] === q.answer)
  const score = right.filter(Boolean).length
  const all = picked.every((p) => p !== undefined)
  const check = () => {
    setChecked(true)
    if (right.every(Boolean)) onPass()
  }
  return (
    <section className="card practical" aria-label="Checkpoint">
      <div className="eyebrow plain">
        {done ? <CheckCircle2 size={14} /> : <ClipboardCheck size={14} />} Checkpoint{done ? ' · passed' : ` · ${quiz.length} questions`}
      </div>
      <ol className="quiz">
        {quiz.map((q, qi) => (
          <li key={q.q}>
            <p className="question">
              <Rich text={q.q} />
            </p>
            <div className="answers">
              {q.options.map((o, oi) => {
                const mark = checked && picked[qi] === oi ? (oi === q.answer ? ' right' : ' wrong') : ''
                return (
                  <button
                    key={o}
                    aria-pressed={picked[qi] === oi}
                    className={mark}
                    onClick={() => {
                      setChecked(false)
                      setPicked((p) => p.map((x, k) => (k === qi ? oi : x)))
                    }}
                  >
                    <span>{letter(oi)}</span>
                    <Rich text={o} />
                  </button>
                )
              })}
            </div>
            {checked && picked[qi] !== undefined && (
              <div className={'feedback' + (right[qi] ? '' : ' retry')} role="status">
                {right[qi] ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
                <div>
                  <b>{right[qi] ? 'Correct' : 'Not quite. Try another answer.'}</b>
                  {right[qi] && (
                    <p>
                      <Rich text={q.why} />
                    </p>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="row">
        <button className="btn primary" disabled={!all} onClick={check}>
          <ClipboardCheck size={15} /> Check answers
        </button>
        {checked && (
          <span className="note" role="status">
            {score} of {quiz.length} correct{score === quiz.length ? ' · lesson complete' : ''}
          </span>
        )}
        {checked && score < quiz.length && (
          <button className="btn ghost" onClick={() => (setChecked(false), setPicked(quiz.map(() => undefined)))}>
            <RotateCcw size={14} /> Start over
          </button>
        )}
      </div>
    </section>
  )
}

export function LessonView({ lesson, done, onComplete }: { lesson: Lesson; done: boolean; onComplete: () => void }) {
  const next = lessons[lessons.indexOf(lesson) + 1]
  return (
    <div className="flesson">
      <div className="fmain">
        <section className="card">
          <div className="card-head">
            <div className="card-title">
              <span className="icon-tile">
                <BookOpen size={16} />
              </span>
              <h2>The lesson</h2>
            </div>
            <span className="note">Follows chapter {lesson.chapter}</span>
          </div>
          <div className="card-body prose">
            {lesson.body.map((p) => (
              <p key={p.slice(0, 40)}>
                <Rich text={p} />
              </p>
            ))}
            {lesson.diagram && <Diagram id={lesson.diagram} />}
          </div>
        </section>
        <Quiz key={lesson.id} quiz={lesson.quiz} done={done} onPass={onComplete} />
        {next && (
          <div className="row">
            <a className="btn primary" href={'#/lesson/' + next.id}>
              Next lesson: {next.title} <ArrowRight size={15} />
            </a>
          </div>
        )}
      </div>
      <aside className="fside">
        <section className="card">
          <div className="card-head">
            <div className="card-title">
              <span className="icon-tile">
                <ListChecks size={16} />
              </span>
              <h2>Key points</h2>
            </div>
          </div>
          <div className="card-body">
            <ul className="takeaways">
              {lesson.takeaways.map((t) => (
                <li key={t}>
                  <Rich text={t} />
                </li>
              ))}
            </ul>
          </div>
        </section>
        <Flashcards key={lesson.id} terms={lesson.terms} label="Key terms" />
        <p className="note source">
          Read further: chapter {lesson.chapter} of <i>{BOOK}</i>.
        </p>
      </aside>
    </div>
  )
}
