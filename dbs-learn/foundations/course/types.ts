/**
 * Foundations: the neuroscience behind the labs, one lesson per textbook chapter.
 * Every lesson is written in our own words; the chapter it follows is named so a learner can read on.
 */
import type { DiagramId } from '../ui/Diagrams'

export interface Term {
  term: string
  /** One or two sentences. The flashcards are built from these. */
  meaning: string
}
export interface Question {
  q: string
  options: string[]
  answer: number
  /** Why the right answer is right, shown once the learner gets there. */
  why: string
}
export interface Lesson {
  id: string
  /** The chapter of Principles of Neural Science (6th ed.) this lesson follows. */
  chapter: number
  title: string
  intro: string
  /** The lesson itself, a paragraph per entry. */
  body: string[]
  /** The points to carry away. */
  takeaways: string[]
  terms: Term[]
  diagram?: DiagramId
  quiz: Question[]
}
export interface Module {
  id: string
  title: string
  summary: string
  lessons: Lesson[]
}
