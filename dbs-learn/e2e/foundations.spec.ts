import { expect, test } from '@playwright/test'
import { lessons, modules } from '../foundations/course/content'

// Neuro Foundations, served from the assembled site at /foundations/.
const SITE = 'http://127.0.0.1:4194/'

test('the landing page offers Neuro Foundations with its size taken from the course', async ({ page }) => {
  await page.goto(SITE)
  await expect(page.getByRole('heading', { name: 'Neuro Foundations' })).toBeVisible()
  await expect(page.locator('#fnd-size')).toHaveText(`${modules.length} modules, ${lessons.length} lessons`)
  await expect(page.locator('#fnd-progress')).toBeHidden()
  await page.locator('#fnd-cta').click()
  await expect(page.getByRole('heading', { level: 1, name: 'Neuroscience foundations' })).toBeVisible()
})

test('passing a checkpoint completes the lesson and is remembered', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const lesson = lessons.find((l) => l.diagram)!
  await page.goto(SITE + 'foundations/#/lesson/' + lesson.id)
  await expect(page.getByRole('heading', { level: 1, name: lesson.title })).toBeVisible()
  await expect(page.locator('figure.diagram svg')).toBeVisible()

  // A wrong answer is flagged and does not complete the lesson.
  const quiz = page.getByLabel('Checkpoint')
  const items = quiz.locator('ol.quiz > li')
  for (const [i, q] of lesson.quiz.entries()) {
    const pick = i === 0 ? (q.answer + 1) % q.options.length : q.answer
    await items.nth(i).locator('.answers button').nth(pick).click()
  }
  await quiz.getByRole('button', { name: 'Check answers' }).click()
  await expect(quiz.getByText(`${lesson.quiz.length - 1} of ${lesson.quiz.length} correct`)).toBeVisible()

  await items.nth(0).locator('.answers button').nth(lesson.quiz[0].answer).click()
  await quiz.getByRole('button', { name: 'Check answers' }).click()
  await expect(quiz.getByText('lesson complete')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('foundations.done'))).toBe(JSON.stringify([lesson.id]))

  // The landing page picks up where the learner left off.
  await page.goto(SITE)
  await expect(page.locator('#fnd-count')).toHaveText(`1 of ${lessons.length} lessons`)
  await expect(page.locator('#fnd-cta')).toHaveText('Continue learning')
  expect(errors).toEqual([])
})

test('flashcards flip to show the meaning', async ({ page }) => {
  await page.goto(SITE + 'foundations/#/review')
  const card = page.locator('.flashcard')
  const first = lessons[0].terms[0]
  await expect(card).toContainText(first.term)
  await card.click()
  await expect(card).toContainText(first.meaning)
})

test('the course map keeps the same learning record as the other labs', async ({ page }) => {
  await page.goto(SITE + 'foundations/')
  await page.evaluate((id) => localStorage.setItem('foundations.done', JSON.stringify([id])), lessons[0].id)
  await page.reload()
  const record = page.locator('aside.record')
  await expect(record.getByRole('heading', { name: 'Your learning record' })).toBeVisible()
  await expect(record.getByRole('img', { name: `1 of ${lessons.length} lessons complete` })).toBeVisible()
  await expect(record.getByLabel('Your progress code')).toContainText('NF')
  await expect(record.getByRole('button', { name: /Export progress/ })).toBeVisible()
})
