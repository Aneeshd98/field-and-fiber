/**
 * The final assessment for Neuro Foundations, as the labs each have one: fifteen questions drawn
 * from every module's checkpoints, graded from the answers alone. Each new attempt draws a new set.
 */
import { lessons, modules, type Question } from './content'

export const EXAM_QUESTIONS = 15
export const PASS_SCORE = 12

export interface ExamQuestion extends Question {
  lessonId: string
}
export interface ExamState {
  attempt: number
  /** The answer index for each question, in order; null where none was given. Set once submitted. */
  answers: (number | null)[] | null
}

const rng = (seed: number) => {
  let s = seed >>> 0 || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

/** The questions for an attempt: at least two from every module, the rest from anywhere, in course order. */
export function examFor(attempt: number): ExamQuestion[] {
  const r = rng(4049 + attempt * 7919)
  const pool = (qs: ExamQuestion[]) => qs.map((q) => [r(), q] as const).sort((a, b) => a[0] - b[0]).map(([, q]) => q)
  const byModule = modules.map((m) => pool(m.lessons.flatMap((l) => l.quiz.map((q) => ({ ...q, lessonId: l.id })))))
  const picked = byModule.flatMap((qs) => qs.slice(0, 2))
  const rest = pool(byModule.flatMap((qs) => qs.slice(2)))
  picked.push(...rest.slice(0, EXAM_QUESTIONS - picked.length))
  const order = (q: ExamQuestion) => lessons.findIndex((l) => l.id === q.lessonId)
  return picked.sort((a, b) => order(a) - order(b))
}

export function scoreExam(state: ExamState): number | null {
  if (!state.answers) return null
  const qs = examFor(state.attempt)
  return qs.filter((q, i) => state.answers![i] === q.answer).length
}

export const passedExam = (state: ExamState) => (scoreExam(state) ?? 0) >= PASS_SCORE

/** Keeps a stored exam only if it has the right shape; the score is always recomputed from the answers. */
export function cleanExam(value: unknown): ExamState | null {
  const v = value as { attempt?: unknown; answers?: unknown } | null
  if (!v || typeof v !== 'object' || !Number.isInteger(v.attempt) || (v.attempt as number) < 0) return null
  const answers = Array.isArray(v.answers) && v.answers.length === EXAM_QUESTIONS && v.answers.every((a) => a === null || (Number.isInteger(a) && a >= 0 && a < 8)) ? (v.answers as (number | null)[]) : null
  return { attempt: v.attempt as number, answers }
}
