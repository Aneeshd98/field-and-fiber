import { useEffect, useState } from 'react'
import { ArrowRight, ChevronRight, CircleCheck, ClipboardCheck, FlaskConical, GraduationCap, Layers3, PanelsTopLeft } from 'lucide-react'
import { lessons, modules, moduleOf } from '../course/content'
import { CODE_FORMAT, COURSE, useIdList } from '../app/progress'
import { applyCourse, exportCourse, validateCourse } from '../../src/app/courseFile'
import { ProgressCode } from '../../src/ui/ProgressCode'
import { AssessmentLink, ProgressTransfer, Ring } from '../../src/ui/CourseRecord'
import { FreeLab } from './FreeLab'
import { LessonView } from './Lesson'
import { Assessment, assessmentStatus, loadAssessment } from './Assessment'

function Mark() {
  return (
    <span className="brand-mark vagus-mark" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 20 20">
        <rect x="1" y="8.6" width="18" height="2.8" rx="1.4" fill="#d6f5f3" />
        <rect x="7" y="5.5" width="6" height="9" rx="1.6" fill="none" stroke="#ffb020" strokeWidth="1.8" />
        <circle cx="16" cy="10" r="1.5" fill="#ffb020" />
      </svg>
    </span>
  )
}

const pad = (n: number) => String(n).padStart(2, '0')
const route = () => window.location.hash.replace(/^#\/?/, '').split('/')

function CourseMap({ done, passed, resume, onRestore }: { done: string[]; passed: string[]; resume: string; onRestore: (ids: string[]) => void }) {
  return (
    <>
      <div className="hero">
        <div>
          <div className="eyebrow">Learning path</div>
          <h1>Course map</h1>
          <p>Five modules on how a cuff on the vagus nerve chooses which fibers fire and which way their spikes travel. Each module ends with a practical on a subject you have not seen, graded against the simulation.</p>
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
                      Module {pad(i + 1)} · {n}/{m.lessons.length} {passed.includes(m.id) && '· practical passed'}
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
              <small>Practicals</small>
              <b>
                {passed.length}
                <em>/ {modules.length}</em>
              </b>
            </div>
            <div className="metric">
              <small>Modules</small>
              <b>
                {modules.filter((m) => m.lessons.every((l) => done.includes(l.id))).length}
                <em>/ {modules.length}</em>
              </b>
            </div>
          </div>
          <AssessmentLink title="Subject assessment" status={assessmentStatus(loadAssessment())} />
          <a className="btn primary" href={'#/lesson/' + resume} style={{ width: '100%', justifyContent: 'center' }}>
            {done.length === 0 ? 'Start learning' : done.length === lessons.length ? 'Revisit lessons' : 'Resume learning'} <ArrowRight size={15} />
          </a>
          <a className="btn" href="#/lab" style={{ width: '100%', justifyContent: 'center' }}>
            <FlaskConical size={15} /> Open the free lab
          </a>
          <ProgressCode format={CODE_FORMAT} finished={[...done.map((id) => 'l:' + id), ...passed.map((id) => 'p:' + id)]} onRestore={onRestore} />
          <ProgressTransfer
            fileName="vagus-lab-progress"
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

export default function App() {
  const [path, setPath] = useState(route)
  const [done, addDone] = useIdList('done')
  const [passed, addPassed] = useIdList('passed')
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
  const page = lesson ? 'lesson' : path[0] === 'lab' ? 'lab' : path[0] === 'assess' ? 'assess' : 'map'
  const resume = (lessons.find((l) => !done.includes(l.id)) ?? lessons[0]).id
  const nav = [
    { id: 'lesson', label: 'Learning studio', href: '#/lesson/' + (lesson?.id ?? resume), icon: PanelsTopLeft },
    { id: 'map', label: 'Course map', href: '#/', icon: Layers3 },
    { id: 'lab', label: 'Free lab', href: '#/lab', icon: FlaskConical },
    { id: 'assess', label: 'Assessment', href: '#/assess', icon: ClipboardCheck },
  ]
  useEffect(() => {
    document.title = (page === 'map' ? 'Course map' : page === 'lab' ? 'Free lab' : page === 'assess' ? 'Subject assessment' : lesson!.title) + ' · Vagus Lab'
  }, [page, lesson])
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <Mark />
            <span className="word">
              Vagus <b>Lab</b>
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
          <CourseMap
            done={done}
            passed={passed}
            resume={resume}
            onRestore={(ids) =>
              ids.forEach((id) => {
                if (id.startsWith('l:')) addDone(id.slice(2))
                else addPassed(id.slice(2))
              })
            }
          />
        ) : page === 'assess' ? (
          <>
            <div className="hero">
              <div>
                <div className="eyebrow">Check your skills</div>
                <h1>Subject assessment</h1>
                <p>Three simulated subjects you have not met. Find each one’s laryngeal, cardiac and respiratory thresholds from the organs and the recording alone. Answers are graded against the simulation’s hidden truth.</p>
              </div>
            </div>
            <Assessment />
          </>
        ) : page === 'lab' ? (
          <>
            <div className="hero">
              <div>
                <div className="eyebrow">Independent practice</div>
                <h1>Free lab</h1>
                <p>A cuff on a simulated cervical vagus nerve. Change the current, the pulse and the wiring, and see which fibers fire, which way their spikes travel, and what the recording and the organs show.</p>
              </div>
            </div>
            <FreeLab />
          </>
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
                <LessonView key={l.id} lesson={l} doneIds={done} passed={passed.includes(module.id)} onComplete={() => (addDone(l.id), setNotice('Lesson complete'))} onPass={() => addPassed(module.id)} />
              </>
            )
          })()
        )}
      </main>
      <footer className="site-foot">
        <span>A teaching simulation of vagus nerve stimulation. Not a model of any device; not for clinical decisions or programming.</span>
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
