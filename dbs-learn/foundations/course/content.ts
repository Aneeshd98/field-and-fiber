/**
 * Foundations course: seven modules following Principles of Neural Science (6th ed.),
 * from the cell to disease. Lessons are our own summaries; each names the chapter it follows.
 */
import type { Lesson, Module } from './types'
import { overview } from './m0-overview'
import { neuron } from './m1-neuron'
import { synapse } from './m2-synapse'
import { sensation } from './m3-sensation'
import { movement } from './m4-movement'
import { systems } from './m5-systems'
import { mindDisease } from './m6-mind-disease'

export type { Lesson, Module, Question, Term } from './types'

export const modules: Module[] = [overview, neuron, synapse, sensation, movement, systems, mindDisease]
export const lessons: Lesson[] = modules.flatMap((m) => m.lessons)

export const moduleOf = (lessonId: string): Module => modules.find((m) => m.lessons.some((l) => l.id === lessonId))!

export const BOOK = 'Principles of Neural Science, 6th edition (Kandel, Koester, Mack and Siegelbaum, McGraw Hill 2021)'
