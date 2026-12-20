/**
 * Subject assessment: three simulated subjects the learner has not met, as Subthalamic Lab's patient
 * assessment does. Everything that shows the fibers is hidden; the learner reads the organs and the
 * recording to find each readout's threshold, and is graded against the simulation's hidden truth.
 */
import type { Settings } from '../app/settings'
import type { Hidden } from '../ui/FreeLab'
import { makeNerve } from '../sim/nerve'
import type { Response } from '../sim/population'
import type { Config } from '../sim/electrode'
import type { Waveform } from '../sim/waveform'
import { markerThreshold, type Marker } from './practicals'

export const CASES = 3
export const PASS_CASES = 2
/** Each threshold must be within this fraction of the true value. */
export const TOLERANCE = 0.25
export const MARKERS: { id: Marker; label: string; fiber: string }[] = [
  { id: 'emg', label: 'Laryngeal EMG threshold (50 µV)', fiber: 'A' },
  { id: 'hr', label: 'Heart-rate threshold (2% drop)', fiber: 'B' },
  { id: 'breath', label: 'Breathing threshold (5% longer)', fiber: 'C' },
]
/** The setting every subject is tested at: a monopolar cuff and 0.5 ms square pulses. */
export const TEST_CONFIG: Config = 'monopolar'
export const TEST_WAVEFORM: Waveform = { shape: 'rect', width: 0.5 }
export const HIDE: Hidden[] = ['recruitment', 'nerve', 'active', 'guides', 'subject']

/** Assessment subjects use their own seed range, away from the lesson (1) and practical (111–505) subjects. */
export const caseSeed = (attempt: number, index: number) => 7001 + attempt * CASES + index
export const casePreset = (seed: number): Partial<Settings> => ({ seed, config: TEST_CONFIG, shape: 'rect', width: 0.5, amplitude: 100, sweeps: 16 })

export type Answers = Record<Marker, string>
export interface CaseResult {
  seed: number
  answers: Answers
  truth: Record<Marker, number>
  ok: Record<Marker, boolean>
  passed: boolean
}
export interface AssessmentState {
  attempt: number
  results: CaseResult[]
}

const within = (guess: number, truth: number) => Number.isFinite(guess) && guess > 0 && Number.isFinite(truth) && Math.abs(Math.log(guess / truth)) <= Math.log(1 + TOLERANCE)

/** Grades one subject. `table` simulates the subject's fibers at the test setting. */
export async function gradeCase(seed: number, answers: Answers, table: (config: Config, w: Waveform) => Promise<Response[]>): Promise<CaseResult> {
  const nerve = makeNerve(seed)
  const responses = await table(TEST_CONFIG, TEST_WAVEFORM)
  const truth = { emg: 0, hr: 0, breath: 0 } as Record<Marker, number>
  const ok = { emg: false, hr: false, breath: false } as Record<Marker, boolean>
  for (const m of MARKERS) {
    truth[m.id] = markerThreshold(nerve, responses, m.id)
    ok[m.id] = within(Number(answers[m.id]) * 1000, truth[m.id])
  }
  return { seed, answers, truth, ok, passed: MARKERS.every((m) => ok[m.id]) }
}

export const passedAssessment = (s: AssessmentState) => s.results.filter((r) => r.passed).length >= PASS_CASES

/** Keeps only stored results that belong to this attempt's subjects, in order; they are re-graded on the page. */
export function cleanAssessment(value: unknown): AssessmentState | null {
  const a = value as { attempt?: unknown; results?: unknown } | null
  if (!a || typeof a !== 'object' || !Number.isInteger(a.attempt) || (a.attempt as number) < 0 || !Array.isArray(a.results)) return null
  const attempt = a.attempt as number
  const results: CaseResult[] = []
  for (const [i, r] of a.results.slice(0, CASES).entries()) {
    const answers = (r as { answers?: Record<string, unknown> })?.answers
    if ((r as { seed?: unknown })?.seed !== caseSeed(attempt, i) || !answers || !MARKERS.every((m) => typeof answers[m.id] === 'string')) break
    results.push(r as CaseResult)
  }
  return { attempt, results }
}
