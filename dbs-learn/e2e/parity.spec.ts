import { expect, test } from '@playwright/test'

const SITE = 'http://127.0.0.1:4194/'

test('the three course tiles on the landing page are the same size', async ({ page }) => {
  await page.goto(SITE)
  const sizes = await page.locator('.lab-grid .lab').evaluateAll((els) => els.map((e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]))
  expect(sizes).toHaveLength(3)
  for (const s of sizes) expect(s).toEqual(sizes[0])
})

test('Vagus Lab progress shows on its landing tile', async ({ page }) => {
  await page.goto(SITE)
  await page.evaluate(() => localStorage.setItem('vagus-lab.done', JSON.stringify(['mixed-nerve'])))
  await page.reload()
  await expect(page.locator('#vgs-count')).toHaveText(/^1 of \d+ lessons$/)
  await expect(page.locator('#vagus-cta')).toHaveText('Continue the lab')
})

for (const lab of ['vagus/', 'foundations/']) {
  test(`${lab} has the learning record, assessment link, progress code and file export`, async ({ page }) => {
    await page.goto(SITE + lab + '#/')
    await expect(page.locator('.record .ring')).toBeVisible()
    await expect(page.locator('.record .assess-status')).toBeVisible()
    await expect(page.locator('.progress-code-value')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Export progress' })).toBeVisible()
    await page.locator('.assess-status').click()
    await expect(page).toHaveURL(/#\/assess$/)
    await expect(page.locator('h1')).toContainText(/assessment/i)
  })
}

test('the Foundations assessment scores fifteen answers', async ({ page }) => {
  await page.goto(SITE + 'foundations/#/assess')
  const questions = page.locator('.quiz > li')
  await expect(questions).toHaveCount(15)
  for (let i = 0; i < 15; i++) await questions.nth(i).locator('.answers button').first().click()
  await page.getByRole('button', { name: 'Submit answers' }).click()
  await expect(page.getByText(/of 15 correct/)).toBeVisible()
})
