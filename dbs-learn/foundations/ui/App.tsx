import { useEffect, useState } from 'react'
import { ArrowRight, ChevronRight, CircleCheck, ClipboardCheck, GraduationCap, Layers, Layers3, PanelsTopLeft } from 'lucide-react'
import { BOOK, lessons, modules, moduleOf } from '../course/content'
import { CODE_FORMAT, COURSE, useDone } from '../course/progress'
import { applyCourse, exportCourse, validateCourse } from '../../src/app/courseFile'
import { ProgressCode } from '../../src/ui/ProgressCode'
import { AssessmentLink, ProgressTransfer, Ring } from '../../src/ui/CourseRecord'
import { Flashcards, LessonView } from './Lesson'
import { Exam, examStatus, loadExam } from './Exam'

function Mark() {
  return (
    <span className="brand-mark foundations-mark" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 20 20">
        <path d="M3 16 V6 L10 3 L17 6 V16" fill="none" stroke="#dbe4ff" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M6 15 V9 M10 15 V8 M14 15 V9" stroke="#ffb020" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')
const route = () => window.location.hash.replace(/^#\/?/, '').split('/')

function CourseMap({ done, resume, onRestore }: { done: string[]; resume: string; onRestore: (ids: string[]) => void }) {
  return (
    <>
      <div className="hero">
        <div>
          <div className="eyebrow">Learning path</div>
          <h1>Neuroscience foundations</h1>
          <p>
            The neuroscience behind the labs, from the single neuron to disorders of the mind. Seven modules and {lessons.length} short lessons, each with key points, flashcards and a checkpoint. Every lesson follows a
            chapter of <i>Principles of Neural Science</i> so you can read further.
          </p>
        </div>
      </div>
      <div className="map-grid">
        <div className="modules">
          {modules.map((m, i) => {
            const n = m.lessons.filter((l) => done.includes(l.id)).length
            return (
              <article key={m.id} className="card module-card">
                <div className="module-top">
                  <span className="icon-tile mono">{pad(i + 1)}</span>
                  <div>
                    <small>
                      Module {pad(i + 1)} · {n}/{m.lessons.length} · chapters {m.lessons[0].chapter}–{m.lessons[m.lessons.length - 1].chapter}
                    </small>
                    <h2>{m.title}</h2>
                  </div>
                </div>
                <p>{m.summary}</p>
                <div className="bar">
                  <i style={{ width: (100 * n) / m.lessons.length + '%' }} />
                </div>
                <ol>
                  {m.lessons.map((l, j) => (
                    <li key={l.id}>
                      <a href={'#/lesson/' + l.id}>
                        <span className={'node' + (done.includes(l.id) ? ' done' : '')}>{done.includes(l.id) ? <CircleCheck size={13} /> : j + 1}</span>
                        {l.title}
                        <ChevronRight size={15} color="var(--muted)" />
                      </a>
                    </li>
                  ))}
                </ol>
              </article>
            )
          })}
        </div>
        <aside className="card record">
          <h2>Your learning record</h2>
          <Ring value={done.length} total={lessons.length} />
          <div className="metrics">
            <div className="metric">
              <small>Modules</small>
              <b>
                {modules.filter((m) => m.lessons.every((l) => done.includes(l.id))).length}
                <em>/ {modules.length}</em>
              </b>
            </div>
            <div className="metric">
              <small>Cards unlocked</small>
              <b>
                {lessons.filter((l) => done.includes(l.id)).flatMap((l) => l.terms).length}
                <em>/ {lessons.flatMap((l) => l.terms).length}</em>
              </b>
            </div>
          </div>
          <AssessmentLink title="Final assessment" status={examStatus(loadExam())} />
          <a className="btn primary" href={'#/lesson/' + resume} style={{ width: '100%', justifyContent: 'center' }}>
            {done.length === 0 ? 'Start learning' : done.length === lessons.length ? 'Revisit lessons' : 'Resume learning'} <ArrowRight size={15} />
          </a>
          <a className="btn" href="#/review" style={{ width: '100%', justifyContent: 'center' }}>
            <Layers size={15} /> Review flashcards
          </a>
          <p className="note">A lesson counts as done once every checkpoint question is right.</p>
          <ProgressCode format={CODE_FORMAT} finished={done.map((id) => 'l:' + id)} onRestore={onRestore} />
          <ProgressTransfer
            fileName="neuro-foundations-progress"
            exportFile={() => exportCourse(COURSE)}
            check={(parsed) => {
              const r = validateCourse(COURSE, parsed)
              return 'error' in r ? r : { lessons: r.progress.done.length, apply: () => applyCourse(COURSE, r.progress) }
            }}
          />
        </aside>
      </div>
    </>
  )
}

function Review({ done }: { done: string[] }) {
  const [scope, setScope] = useState<string>('all')
  const pool = (scope === 'all' ? lessons : scope === 'done' ? lessons.filter((l) => done.includes(l.id)) : modules.find((m) => m.id === scope)!.lessons).flatMap((l) => l.terms)
  return (
    <>
      <div className="hero">
        <div>
          <div className="eyebrow">Independent practice</div>
          <h1>Flashcard review</h1>
          <p>Every key term in the course. Pick a module, or only the lessons you have finished, and work through the deck.</p>
        </div>
      </div>
      <div className="review">
        <label className="fctl">
          Deck
          <select className="fselect" value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="all">All modules ({lessons.flatMap((l) => l.terms).length} cards)</option>
            <option value="done">Lessons I have finished</option>
            {modules.map((m, i) => (
              <option key={m.id} value={m.id}>
                Module {pad(i + 1)}: {m.title}
              </option>
            ))}
          </select>
        </label>
        {pool.length ? <Flashcards key={scope} terms={pool} label="Deck" /> : <p className="note">Finish a lesson’s checkpoint and its terms will appear here.</p>}
      </div>
    </>
  )
}

export default function App() {
  const [path, setPath] = useState(route)
  const [done, addDone] = useDone()
  useEffect(() => {
    const on = () => {
      setPath(route())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2600)
    return () => clearTimeout(t)
  }, [notice])
  const lesson = path[0] === 'lesson' ? lessons.find((l) => l.id === path[1]) : undefined
  const page = lesson ? 'lesson' : path[0] === 'review' ? 'review' : path[0] === 'assess' ? 'assess' : 'map'
  const resume = (lessons.find((l) => !done.includes(l.id)) ?? lessons[0]).id
  const nav = [
    { id: 'lesson', label: 'Learning studio', href: '#/lesson/' + (lesson?.id ?? resume), icon: PanelsTopLeft },
    { id: 'map', label: 'Course map', href: '#/', icon: Layers3 },
    { id: 'review', label: 'Flashcards', href: '#/review', icon: Layers },
    { id: 'assess', label: 'Assessment', href: '#/assess', icon: ClipboardCheck },
  ]
  useEffect(() => {
    document.title = lesson ? `${lesson.title} · Foundations` : page === 'review' ? 'Flashcards · Foundations' : page === 'assess' ? 'Final assessment · Foundations' : 'Foundations · Field & Fiber'
  }, [lesson, page])
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <Mark />
            <span className="word">
              Neuro <b>Foundations</b>
            </span>
          </a>
          <nav className="nav" aria-label="Main">
            {nav.map((n) => (
              <a key={n.id} href={n.href} aria-current={page === n.id ? 'page' : undefined}>
                <n.icon size={16} />
                <span>{n.label}</span>
              </a>
            ))}
          </nav>
          <div className="topbar-right">
            <div className="progress-mini">
              <GraduationCap size={16} />
              <b>
                {done.length}/{lessons.length}
              </b>
              lessons
            </div>
          </div>
        </div>
      </header>
      <main>
        {page === 'map' ? (
          <CourseMap done={done} resume={resume} onRestore={(ids) => addDone(...ids.filter((id) => id.startsWith('l:')).map((id) => id.slice(2)))} />
        ) : page === 'assess' ? (
          <>
            <div className="hero">
              <div>
                <div className="eyebrow">Check your knowledge</div>
                <h1>Final assessment</h1>
                <p>Fifteen questions drawn from every module’s checkpoints, answered without the lessons open. Submit once to see your score and the reason for each answer; start again for a new set.</p>
              </div>
            </div>
            <Exam />
          </>
        ) : page === 'review' ? (
          <Review done={done} />
        ) : (
          (() => {
            const l = lesson!
            const module = moduleOf(l.id)
            return (
              <>
                <nav className="crumbs" aria-label="Breadcrumb">
                  <a href="#/">Course</a>
                  <ChevronRight size={13} />
                  <span>{module.title}</span>
                  <ChevronRight size={13} />
                  <strong>Lesson {pad(module.lessons.indexOf(l) + 1)}</strong>
                </nav>
                <div className="hero">
                  <div>
                    <div className="eyebrow">
                      Module {pad(modules.indexOf(module) + 1)} · {module.title}
                    </div>
                    <h1>{l.title}</h1>
                    <p>{l.intro}</p>
                  </div>
                  <div className="hero-side">
                    <div className="bar-label">
                      Course progress
                      <b>
                        {done.length} / {lessons.length}
                      </b>
                    </div>
                    <div className="bar">
                      <i style={{ width: (100 * done.length) / lessons.length + '%' }} />
                    </div>
                  </div>
                </div>
                <LessonView key={l.id} lesson={l} doneIds={done} onComplete={() => (addDone(l.id), setNotice('Lesson complete'))} />
              </>
            )
          })()
        )}
      </main>
      <footer className="site-foot">
        <span>
          Study notes written for Field &amp; Fiber, following <i>{BOOK}</i>. Not medical advice.
        </span>
        <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
          <a href="../">All labs · Field &amp; Fiber</a>
        </span>
      </footer>
      {notice && (
        <div className="toast" role="status">
          <CircleCheck size={16} />
          {notice}
        </div>
      )}
    </>
  )
}
