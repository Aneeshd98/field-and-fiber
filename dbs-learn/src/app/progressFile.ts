/**
 * Progress files for the courses that keep plain lists of ids (Vagus Lab, Neuro Foundations).
 * Same shape as Subthalamic Lab's: { app, version, exported, progress }. Unknown ids are dropped,
 * so a file from an older course still imports.
 */
export interface ListSpec {
  /** Written into the file and checked on import. */
  app: string
  /** Shown in messages, e.g. 'Vagus Lab'. */
  name: string
  /** Local-storage prefix, e.g. 'vagus-lab.'. */
  prefix: string
  /** Each stored list, with the ids it may hold and a name for messages. */
  lists: Record<string, { known: string[]; label: string }>
}
export const FILE_VERSION = 1

export interface ListFile {
  app: string
  version: number
  exported: string
  progress: Record<string, string[]>
}

const clean = (v: unknown, known: string[]) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && known.includes(x)))] : [])

export function exportLists(spec: ListSpec, read: (key: string) => unknown, now = new Date()): ListFile {
  const progress: Record<string, string[]> = {}
  for (const [key, { known }] of Object.entries(spec.lists)) progress[key] = clean(read(key), known)
  return { app: spec.app, version: FILE_VERSION, exported: now.toISOString(), progress }
}

export function validateLists(spec: ListSpec, file: unknown): { progress: Record<string, string[]> } | { error: string } {
  if (!file || typeof file !== 'object') return { error: 'This is not a progress file.' }
  const f = file as Record<string, unknown>
  if (f.app !== spec.app) return { error: `This file was not exported from ${spec.name}.` }
  if (typeof f.version !== 'number' || f.version > FILE_VERSION) return { error: 'This progress file is from a newer version of the course.' }
  const p = (f.progress ?? {}) as Record<string, unknown>
  const progress: Record<string, string[]> = {}
  for (const [key, { known, label }] of Object.entries(spec.lists)) {
    const v = p[key]
    if (v !== undefined && (!Array.isArray(v) || !v.every((x) => typeof x === 'string'))) return { error: `The ${label} list is malformed.` }
    progress[key] = clean(v, known)
  }
  return { progress }
}

export function readStored(prefix: string, key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(prefix + key) ?? 'null')
  } catch {
    return null
  }
}
