/**
 * Progress files for the lessons-and-practicals courses (Vagus Lab and Neuro Foundations): the same
 * export and import Subthalamic Lab offers, so a learner can move any course between browsers.
 * Subthalamic Lab keeps its own format (src/app/progress.ts), which also re-grades its assessment.
 */

export interface CourseSpec {
  /** Written into the file, and checked on import. */
  app: string
  /** The course's name, for messages. */
  name: string
  /** Local storage prefix, e.g. 'vagus-lab.'. */
  prefix: string
  lessonIds: string[]
  /** Ids a practical can be passed for; empty for a course without practicals. */
  moduleIds: string[]
  /**
   * Re-checks a stored assessment from its answers, so an edited file cannot claim a pass.
   * Returns the clean value to keep, or null to drop it.
   */
  assessment?: (value: unknown) => unknown
}

export const COURSE_FILE_VERSION = 1

export interface CourseProgress {
  done: string[]
  passed: string[]
  predictions: Record<string, number>
  assessment: unknown
}
export interface CourseFile {
  app: string
  version: number
  exported: string
  progress: CourseProgress
}

const read = (spec: CourseSpec, key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(spec.prefix + key) ?? 'null')
  } catch {
    return null
  }
}

export function exportCourse(spec: CourseSpec, now = new Date()): CourseFile {
  const raw = { app: spec.app, version: COURSE_FILE_VERSION, progress: { done: read(spec, 'done'), passed: read(spec, 'passed'), predictions: read(spec, 'predictions'), assessment: read(spec, 'assessment') } }
  const v = validateCourse(spec, raw, true)
  return { app: spec.app, version: COURSE_FILE_VERSION, exported: now.toISOString(), progress: 'progress' in v ? v.progress : { done: [], passed: [], predictions: {}, assessment: null } }
}

/** Checks an imported file. Unknown ids are dropped, so a file from an older course still imports. */
export function validateCourse(spec: CourseSpec, file: unknown, lenient = false): { progress: CourseProgress } | { error: string } {
  if (!file || typeof file !== 'object') return { error: 'This is not a progress file.' }
  const f = file as Record<string, unknown>
  if (f.app !== spec.app) return { error: `This file was not exported from ${spec.name}.` }
  if (typeof f.version !== 'number' || f.version > COURSE_FILE_VERSION) return { error: 'This progress file is from a newer version of the course.' }
  const p = (f.progress ?? {}) as Record<string, unknown>
  const ids = (v: unknown, known: string[], what: string): string[] | string => {
    if (v === undefined || v === null) return []
    if (!Array.isArray(v) || !v.every((x) => typeof x === 'string')) return lenient ? [] : `The ${what} list is malformed.`
    return [...new Set(v.filter((x) => known.includes(x)))]
  }
  const done = ids(p.done, spec.lessonIds, 'completed lessons')
  if (typeof done === 'string') return { error: done }
  const passed = ids(p.passed, spec.moduleIds, 'passed practicals')
  if (typeof passed === 'string') return { error: passed }
  const predictions: Record<string, number> = {}
  if (p.predictions && typeof p.predictions === 'object')
    for (const [k, v] of Object.entries(p.predictions)) if (spec.lessonIds.includes(k) && Number.isInteger(v) && (v as number) >= 0 && (v as number) < 8) predictions[k] = v as number
  const assessment = spec.assessment && p.assessment != null ? spec.assessment(p.assessment) : null
  return { progress: { done, passed, predictions, assessment } }
}

/** Replace this browser's progress with an imported one. */
export function applyCourse(spec: CourseSpec, progress: CourseProgress) {
  for (const [key, value] of Object.entries(progress)) {
    if (value === null) localStorage.removeItem(spec.prefix + key)
    else localStorage.setItem(spec.prefix + key, JSON.stringify(value))
  }
}
