/** Foundations progress, kept in this browser's local storage. */
import { useState } from 'react'
import type { CodeFormat } from '../../src/app/progressCode'
import type { ListSpec } from '../../src/app/progressFile'
import { lessons } from './content'

export const PREFIX = 'foundations.'

export function load<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null')
    return v ?? fallback
  } catch {
    return fallback
  }
}
export function store(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Private browsing or a full store: progress simply is not kept.
  }
}

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])

/** Lessons whose checkpoint quiz has been passed. */
export function useDone() {
  const [list, setList] = useState<string[]>(() => strings(load<unknown>('done', [])))
  const add = (id: string) =>
    setList((l) => {
      if (l.includes(id)) return l
      const next = [...l, id]
      store('done', next)
      return next
    })
  return [list, add] as const
}

/** Progress files for Neuro Foundations: completed lessons. */
export const PROGRESS_FILE: ListSpec = {
  app: 'neuro-foundations',
  name: 'Neuro Foundations',
  prefix: PREFIX,
  lists: { done: { known: lessons.map((l) => l.id), label: 'completed lessons' } },
}

/** Progress codes for Neuro Foundations (see src/app/progressCode.ts). Version 1's order is frozen: add a version for new lessons. */
export const CODE_FORMAT: CodeFormat = {
  prefix: 'NF',
  version: '1',
  orders: {
    '1': [
      'l:brain-behavior', 'l:genes-behavior', 'l:cells-circuits', 'l:neuroanatomy', 'l:computation', 'l:imaging',
      'l:cells', 'l:ion-channels', 'l:membrane-potential', 'l:action-potential',
      'l:synapse-overview', 'l:nmj', 'l:integration', 'l:second-messengers', 'l:release', 'l:neurotransmitters',
      'l:sensory-coding', 'l:somatosensory-receptors', 'l:touch', 'l:pain',
      'l:sensorimotor-control', 'l:motor-unit', 'l:spinal-reflexes', 'l:locomotion',
      'l:cerebellum', 'l:basal-ganglia', 'l:bmi', 'l:brain-stem', 'l:hypothalamus',
      'l:decisions', 'l:nerve-muscle-disease', 'l:epilepsy', 'l:conscious-unconscious', 'l:schizophrenia',
    ],
  },
}
