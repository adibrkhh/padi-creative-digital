import { expect, test } from '@playwright/test'

// P01: /work list (DEMO projects in development) and the project pages.

test('work list shows every project, filters by service and fits the screen', async ({ page }) => {
  await page.goto('/id/work')
  await expect(page.getByRole('heading', { level: 1, name: 'Portofolio' })).toBeVisible()
  const cards = page.locator('.work-grid .work-card')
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

test('work list groups projects by format, video cards play muted with a sound pill and Watch full', async ({ page }) => {
  await page.goto('/en/work')
  const formats = page.getByRole('navigation', { name: 'Format' })
  await expect(formats.getByRole('link')).toHaveText(['01Video', '02Photography', '03Design'])
  for (const [name, count] of [['Video', 2], ['Photography', 2], ['Design', 2]] as const) {
    const group = page.getByRole('region', { name })
    await expect(group.getByRole('heading', { level: 3 })).toHaveCount(count)
  }
  const video = page.getByRole('region', { name: 'Video' })
  const card = video.locator('.work-card').first()
  // Portrait 9:16 cards.
  const box = (await card.locator('.work-media').boundingBox())!
  expect(Math.abs(box.height / box.width - 16 / 9)).toBeLessThan(0.02)
  const full = card.getByRole('link', { name: /^Watch full/ })
  await expect(full).toHaveAttribute('href', 'https://example.com/')
  await expect(full).toHaveAttribute('target', '_blank')
  await card.scrollIntoViewIfNeeded()
  const clip = card.locator('video')
  await expect.poll(() => clip.evaluate((element) => !(element as HTMLVideoElement).paused && (element as HTMLVideoElement).muted)).toBe(true)
  const sound = card.getByRole('button', { name: /^Sound off/ })
  await sound.click()
  await expect(card.getByRole('button', { name: /^Sound on/ })).toBeVisible()
  expect(await clip.evaluate((element) => (element as HTMLVideoElement).muted)).toBe(false)
  // A click anywhere on the video opens the same full video (P08 revision).
  await expect(card.locator('a.work-media-open')).toHaveAttribute('href', 'https://example.com/')
  // Photo and design cards have no video controls; "View" and a click on the
  // picture open it full screen and stay on the page.
  const design = page.getByRole('region', { name: 'Design' })
  await expect(design.locator('video, .sound-pill')).toHaveCount(0)
  const designCard = design.locator('.work-card').first()
  await expect(designCard.getByRole('button', { name: /^View image/ })).toHaveCount(1)
  await designCard.locator('.work-media').click({ position: { x: 20, y: 20 } })
  await expect(page.locator('dialog.media-modal[open] img')).toBeVisible()
  expect(page.url()).toMatch(/\/en\/work$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.media-modal[open]')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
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
  await expect(page.getByRole('link', { name: /^Watch full/ })).toHaveAttribute('href', 'https://example.com/')
  const video = page.locator('.project-media').first()
  await expect(video).toHaveAttribute('controls', '')
  expect(await video.evaluate((element) => (element as HTMLVideoElement).paused && (element as HTMLVideoElement).muted)).toBe(true)
})

test('unknown project slugs are not found', async ({ page }) => {
  expect((await page.goto('/id/work/tidak-ada'))?.status()).toBe(404)
})

test('work list: "View" opens the large image in a modal with title and Close', async ({ page }) => {
  await page.goto('/en/work')
  await page.waitForLoadState('networkidle')
  const photo = page.getByRole('region', { name: 'Photography' }).locator('.work-card').first()
  await photo.scrollIntoViewIfNeeded()
  await photo.hover()
  await photo.getByRole('button', { name: /^View image:/ }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('img')).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  // Videos with a linked full version keep opening it in a new tab (covered above).
})
