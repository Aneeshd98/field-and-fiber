import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, CircleAlert, ClipboardCheck, RotateCcw, Stethoscope } from 'lucide-react'
import { load, store } from '../app/progress'
import { fmtMa } from '../app/settings'
import { responsesFor } from '../app/engine'
import { makeNerve } from '../sim/nerve'
import { CASES, HIDE, MARKERS, PASS_CASES, TOLERANCE, caseSeed, casePreset, cleanAssessment, gradeCase, passedAssessment, type Answers, type AssessmentState, type CaseResult } from '../course/assessment'
import { FreeLab } from './FreeLab'

const EMPTY: Answers = { emg: '', hr: '', breath: '' }
export const loadAssessment = (): AssessmentState => cleanAssessment(load<unknown>('assessment', null)) ?? { attempt: 0, results: [] }

/** The status line for the course map's record card. */
export function assessmentStatus(a: AssessmentState) {
  if (a.results.length >= CASES) return (passedAssessment(a) ? 'Passed' : 'Not passed') + ` · ${a.results.filter((r) => r.passed).length} of ${CASES} subjects`
  return a.results.length ? `In progress · subject ${a.results.length + 1} of ${CASES}` : 'Three unseen subjects'
}

const table = (seed: number) => {
  const nerve = makeNerve(seed)
  return (c: Parameters<typeof responsesFor>[1], w: Parameters<typeof responsesFor>[2]) => responsesFor(nerve, c, w)
}

function Steps({ results, current }: { results: CaseResult[]; current: number }) {
  return (
    <ol className="case-steps" aria-label="Assessment subjects">
      {Array.from({ length: CASES }, (_, i) => {
        const r = results[i]
        const state = r ? (r.passed ? 'passed' : 'failed') : i === current ? 'current' : 'waiting'
        return (
          <li key={i} className={state} aria-current={i === current ? 'step' : undefined}>
            <span>{r ? r.passed ? <CheckCircle2 size={14} /> : <CircleAlert size={14} /> : i + 1}</span>
            Subject {i + 1}
          </li>
        )
      })}
    </ol>
  )
}

function ResultRows({ r }: { r: CaseResult }) {
  return (
    <div className="results">
      {MARKERS.map((m) => (
        <div key={m.id} className={'result-row' + (r.ok[m.id] ? ' ok' : '')}>
          {r.ok[m.id] ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
          <div>
            <b>
              {m.label.split(' (')[0]} · {m.fiber} fibers
            </b>
            <span>
              You: {r.answers[m.id] ? r.answers[m.id] + ' mA' : '—'} · true {Number.isFinite(r.truth[m.id]) ? fmtMa(r.truth[m.id]) : 'above the stimulator’s range'}, ±{TOLERANCE * 100}% accepted
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function Assessment() {
  const [state, setState] = useState(loadAssessment)
  const [answers, setAnswers] = useState<Answers>(EMPTY)
  const [graded, setGraded] = useState<CaseResult | null>(null)
  const [busy, setBusy] = useState(false)
  const index = state.results.length
  const finished = index >= CASES
  const seed = graded?.seed ?? (finished ? null : caseSeed(state.attempt, index))

  const save = (next: AssessmentState) => {
    setState(next)
    store('assessment', next)
  }
  // Stored results are re-graded from their answers, so an edited or imported pass does not count.
  useEffect(() => {
    let live = true
    const stored = loadAssessment()
    if (!stored.results.length) return
    Promise.all(stored.results.map((r) => gradeCase(r.seed, r.answers, table(r.seed)))).then((results) => {
      if (live) save({ attempt: stored.attempt, results })
    })
    return () => {
      live = false
    }
  }, [])

  const complete = MARKERS.every((m) => Number(answers[m.id]) > 0)
  const passedCount = state.results.filter((r) => r.passed).length

  return (
    <div className="vassess">
      <aside className="card case-card" aria-label="Assessment questions">
        <header className="card-head">
          <div className="card-title">
            <span className="icon-tile">
              <Stethoscope size={16} />
            </span>
            <h2>Subject assessment</h2>
          </div>
          <span className="tag">
            Pass {PASS_CASES} of {CASES}
          </span>
        </header>
        <Steps results={state.results} current={graded ? index - 1 : index} />
        {graded ? (
          <div className="case-body">
            <div className={'feedback ' + (graded.passed ? '' : 'retry')} role="status">
              {graded.passed ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
              <div>
                <b>{graded.passed ? 'Subject passed' : 'Not this time'}</b>
                <p>{graded.passed ? 'All three thresholds matched the hidden truth.' : 'A subject passes when all three thresholds are within range.'}</p>
              </div>
            </div>
            <ResultRows r={graded} />
            <button className="btn primary" onClick={() => (setGraded(null), setAnswers(EMPTY))}>
              {finished ? 'See result' : 'Next subject'} <ArrowRight size={15} />
            </button>
          </div>
        ) : finished ? (
          <div className="case-body">
            <div className={'feedback ' + (passedAssessment(state) ? '' : 'retry')} role="status">
              {passedAssessment(state) ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
              <div>
                <b>{passedAssessment(state) ? 'Assessment passed' : 'Assessment not passed'}</b>
                <p>
                  {passedCount} of {CASES} subjects passed; {PASS_CASES} are needed.
                </p>
              </div>
            </div>
            {state.results.map((r, i) => (
              <details key={i} className="case-detail">
                <summary>
                  Subject {i + 1} · {r.passed ? 'passed' : 'not passed'}
                </summary>
                <ResultRows r={r} />
              </details>
            ))}
            <button className="btn" onClick={() => save({ attempt: state.attempt + 1, results: [] })}>
              <RotateCcw size={15} /> Start again with new subjects
            </button>
          </div>
        ) : (
          <form
            className="case-body"
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              const result = await gradeCase(seed!, answers, table(seed!))
              setBusy(false)
              save({ ...state, results: [...state.results, result] })
              setGraded(result)
            }}
          >
            <p className="note" style={{ marginTop: 0 }}>
              A subject you have not met. The fibers are hidden: use the organ readouts and the recording. Keep the cuff monopolar with 0.5 ms square pulses, sweep the current up slowly, and note the lowest current at which each readout reaches its
              threshold. Each must be within {TOLERANCE * 100}%.
            </p>
            {MARKERS.map((m, i) => (
              <fieldset key={m.id}>
                <legend>
                  {i + 1} · {m.label}
                </legend>
                <label className="peak-input">
                  <input type="number" step="any" min="0" inputMode="decimal" aria-label={m.label + ' in milliamps'} value={answers[m.id]} onChange={(e) => setAnswers({ ...answers, [m.id]: e.target.value })} />
                  mA
                </label>
              </fieldset>
            ))}
            <button className="btn primary" type="submit" disabled={!complete || busy}>
              <ClipboardCheck size={15} /> {busy ? 'Grading…' : `Submit subject ${index + 1}`}
            </button>
          </form>
        )}
      </aside>
      <div className="vassess-lab">
        {seed !== null ? (
          <FreeLab key={seed} storageKey={'vagus-lab.assess.' + seed} preset={casePreset(seed)} hide={HIDE} />
        ) : (
          <div className="card pane">
            <p className="note" style={{ margin: 0 }}>
              All three subjects are done. Start again for new subjects.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
