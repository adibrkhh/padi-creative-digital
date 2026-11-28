import { expect, test, type Page } from '@playwright/test'

// PRD 07, revised by Adi (2026-11-28): a monochrome card grid, every client
// a quiet card with only its logo (no name), one colour until hovered, then
// in its own colours; no category filter, no motion.
function clients(page: Page) {
  return page.locator('section#clients')
}

test('Clients are equal cards with only a logo, no filter (id)', async ({ page }) => {
  await page.goto('/id')
  const section = clients(page)
  await expect(section.getByRole('heading', { level: 2, name: /Klien & Pengalaman/ })).toBeVisible()
  await expect(section.getByRole('button')).toHaveCount(0)
  const cards = section.getByRole('list', { name: /Klien & Pengalaman/ }).getByRole('listitem')
  await expect(cards).toHaveCount(8)
  // No visible names; each logo is named for screen readers.
  await expect(cards.first()).toHaveText('')
  await expect(section.getByRole('img', { name: 'DEMO Logo 01' })).toHaveCount(1)
  // Every card has the same height, and the logo boxes line up.
  const heights = await section.locator('.client-card').evaluateAll((items) => new Set(items.map((item) => Math.round(item.getBoundingClientRect().height))).size)
  expect(heights).toBe(1)
  // Logos are silhouettes in the text colour (no inverted images).
  await expect(section.locator('.client-mark')).toHaveCount(8)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('The grid has 3, 4 or 6 columns depending on the screen (en)', async ({ page }) => {
  await page.goto('/en')
  const tops = await clients(page).locator('.client-card').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)))
  const perRow = tops.filter((top) => top === tops[0]).length
  const width = page.viewportSize()?.width ?? 0
  expect(perRow).toBe(width >= 1024 ? 6 : width >= 768 ? 4 : 3)
})

test('Hovering a card shows the logo in its own colours', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, 'hover is a pointer interaction')
  await page.goto('/en')
  const card = clients(page).locator('.client-card').first()
  const opacity = (selector: string) => card.locator(selector).evaluate((element) => Number(getComputedStyle(element).opacity))
  expect(await opacity('.client-mark')).toBeGreaterThan(0.5)
  expect(await opacity('.client-logo')).toBe(0)
  await card.hover()
  await expect.poll(() => opacity('.client-logo')).toBe(1)
  await expect.poll(() => opacity('.client-mark')).toBe(0)
})

test('Logos are labeled DEMO once and no empty testimonials block is rendered', async ({ page }) => {
  await page.goto('/en')
  const section = clients(page)
  await expect(section.locator('.demo-badge')).toHaveCount(1)
  await expect(section.locator('.testimonials')).toHaveCount(0)
})
