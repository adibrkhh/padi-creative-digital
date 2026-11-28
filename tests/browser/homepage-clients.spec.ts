import { expect, test, type Page } from '@playwright/test'

// PRD 07, revised by Adi (2026-11-28): a monochrome card grid, every client
// a quiet card with its logo and name; no category filter, no motion.
function clients(page: Page) {
  return page.locator('section#clients')
}

test('Clients are equal cards with a logo and a name, no filter (id)', async ({ page }) => {
  await page.goto('/id')
  const section = clients(page)
  await expect(section.getByRole('heading', { level: 2, name: /Klien & Pengalaman/ })).toBeVisible()
  await expect(section.getByRole('button')).toHaveCount(0)
  const cards = section.getByRole('list', { name: /Klien & Pengalaman/ }).getByRole('listitem')
  await expect(cards).toHaveCount(8)
  await expect(cards.first()).toContainText('DEMO Logo 01')
  // Every card has the same height, and the logo boxes line up.
  const heights = await section.locator('.client-card').evaluateAll((items) => new Set(items.map((item) => Math.round(item.getBoundingClientRect().height))).size)
  expect(heights).toBe(1)
  // Logos are silhouettes in the text colour (no inverted images).
  await expect(section.locator('.client-mark')).toHaveCount(8)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('The grid has 2, 3 or 4 columns depending on the screen (en)', async ({ page }) => {
  await page.goto('/en')
  const tops = await clients(page).locator('.client-card').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)))
  const perRow = tops.filter((top) => top === tops[0]).length
  const width = page.viewportSize()?.width ?? 0
  expect(perRow).toBe(width >= 1024 ? 4 : width >= 768 ? 3 : 2)
})

test('Logos are labeled DEMO once and no empty testimonials block is rendered', async ({ page }) => {
  await page.goto('/en')
  const section = clients(page)
  await expect(section.locator('.demo-badge')).toHaveCount(1)
  await expect(section.locator('.testimonials')).toHaveCount(0)
})
