import { expect, test } from '@playwright/test'

// P01: /work list (DEMO projects in development) and the project pages.

test('work list shows every project, filters by service and fits the screen', async ({ page }) => {
  await page.goto('/id/work')
  await expect(page.getByRole('heading', { level: 1, name: 'Portofolio' })).toBeVisible()
  const cards = page.locator('.work-list .work-card')
  await expect(cards).toHaveCount(6)
  const filter = page.getByRole('navigation', { name: 'Filter layanan' })
  await page.waitForLoadState('networkidle')
  await filter.getByRole('link', { name: 'Pembuatan Website' }).click()
  await expect(page).toHaveURL(/\/id\/work\?service=website-development/, { timeout: 30_000 })
  await expect(cards).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.goto('/id/work?service=bogus')
  await expect(cards).toHaveCount(6)
})

test('project pages show Visual Showcase and Case Study, next project and the contact CTA', async ({ page }) => {
  await page.goto('/en/work')
  // Click once the page is interactive (a slow dev server may still be hydrating).
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: 'DEMO · Sample Project 02' }).click()
  await expect(page).toHaveURL(/\/en\/work\/demo-project-02$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'DEMO · Sample Project 02' })).toBeVisible()
  await expect(page.getByRole('note')).toContainText('DEMO')
  await expect(page.getByRole('heading', { level: 2, name: 'Challenge' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Outcome' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Discuss a Project' })).toHaveAttribute('href', '/en/contact')
  await expect(page.locator('.project-next')).toHaveAttribute('href', '/en/work/demo-project-03')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  // Visual Showcase with a video: never plays by itself.
  await page.goto('/en/work/demo-project-01')
  await expect(page.getByRole('heading', { level: 2, name: 'Challenge' })).toHaveCount(0)
  const video = page.locator('.project-media').first()
  await expect(video).toHaveAttribute('controls', '')
  expect(await video.evaluate((element) => (element as HTMLVideoElement).paused && (element as HTMLVideoElement).muted)).toBe(true)
})

test('unknown project slugs are not found', async ({ page }) => {
  expect((await page.goto('/id/work/tidak-ada'))?.status()).toBe(404)
})
