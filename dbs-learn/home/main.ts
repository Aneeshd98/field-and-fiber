import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@fontsource/jetbrains-mono/500.css'
import './home.css'
import { startFieldFiber } from './fieldFiber'
import { readDone, summarize } from './progress'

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

// Vagus Lab: the same, from the progress it keeps under its own prefix.
const vgs = __VAGUS__
$('vgs-size').textContent = `${vgs.modules} modules, ${vgs.lessons.length} lessons`
const v = summarize(readDone('vagus-lab.done'), vgs)
if (v.count > 0) {
  $('vgs-progress').hidden = false
  $<HTMLSpanElement>('vgs-bar').style.width = `${(100 * v.count) / v.total}%`
  $('vgs-count').textContent = `${v.count} of ${v.total} lessons`
  const cta = $<HTMLAnchorElement>('vagus-cta')
  cta.href = v.next ? `vagus/#/lesson/${v.next.id}` : 'vagus/'
  cta.textContent = v.next ? 'Continue the lab' : 'Review the lab'
}

// Neuro Foundations: size from the course, and where a returning learner left off.
const fnd = __FOUNDATIONS__
$('fnd-size').textContent = `${fnd.modules} modules, ${fnd.lessons.length} lessons`
const f = summarize(readDone('foundations.done'), fnd)
if (f.count > 0) {
  $('fnd-progress').hidden = false
  $<HTMLSpanElement>('fnd-bar').style.width = `${(100 * f.count) / f.total}%`
  $('fnd-count').textContent = `${f.count} of ${f.total} lessons`
  const cta = $<HTMLAnchorElement>('fnd-cta')
  cta.href = f.next ? `foundations/#/lesson/${f.next.id}` : 'foundations/'
  cta.textContent = f.next ? 'Continue learning' : 'Review the lessons'
}

startFieldFiber($<HTMLCanvasElement>('field-fiber'))
