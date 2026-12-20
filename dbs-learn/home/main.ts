import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@fontsource/jetbrains-mono/500.css'
import './home.css'
import { startFieldFiber } from './fieldFiber'
import { readDone, summarize, type LabInfo } from './progress'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

const stn = __SUBTHALAMIC__
$('stn-size').textContent = `${stn.modules} modules, ${stn.lessons.length} lessons`

// Returning learners pick up where they left off.
const p = summarize(readDone(), stn)
if (p.count > 0) {
  const href = p.next ? `subthalamic/#/lesson/${p.next.id}` : 'subthalamic/'
  $('stn-progress').hidden = false
  $<HTMLSpanElement>('stn-bar').style.width = `${(100 * p.count) / p.total}%`
  $('stn-count').textContent = `${p.count} of ${p.total} lessons`
  const cta = $<HTMLAnchorElement>('stn-cta')
  cta.href = href
  cta.textContent = p.next ? 'Continue the lab' : 'Review the lab'
  const hero = $<HTMLAnchorElement>('hero-cta')
  hero.href = href
  hero.textContent = p.next ? 'Continue Subthalamic Lab' : 'Review Subthalamic Lab'
  const note = $('hero-note')
  note.hidden = false
  note.textContent = p.next ? `Next up: ${p.next.title} · ${p.count} of ${p.total} lessons done` : `All ${p.total} lessons done.`
}

// The other courses show their size and, for a returning learner, where they left off.
function course(id: string, info: LabInfo, key: string, path: string, verbs: [string, string]) {
  $(id + '-size').textContent = `${info.modules} modules, ${info.lessons.length} lessons`
  const q = summarize(readDone(key), info)
  if (q.count === 0) return
  $(id + '-progress').hidden = false
  $<HTMLSpanElement>(id + '-bar').style.width = `${(100 * q.count) / q.total}%`
  $(id + '-count').textContent = `${q.count} of ${q.total} lessons`
  const cta = $<HTMLAnchorElement>(id + '-cta')
  cta.href = q.next ? `${path}#/lesson/${q.next.id}` : path
  cta.textContent = q.next ? verbs[0] : verbs[1]
}
course('vagus', __VAGUS__, 'vagus-lab.done', 'vagus/', ['Continue the lab', 'Review the lab'])
course('fnd', __FOUNDATIONS__, 'foundations.done', 'foundations/', ['Continue learning', 'Review the lessons'])

startFieldFiber($<HTMLCanvasElement>('field-fiber'))
