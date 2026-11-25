import { expect, test } from '@playwright/test'

test('Insights preview shows one main and three supporting articles (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#insights')
  await expect(section.getByRole('heading', { level: 2, name: 'Artikel Terbaru' })).toBeVisible()
  await expect(section.locator('.insight-main')).toHaveCount(1)
  await expect(section.locator('.insight-supporting')).toHaveCount(3)
  await expect(section.locator('.insight-excerpt')).toHaveCount(4)
  await expect(section.locator('.demo-badge')).toHaveCount(4)
  await expect(section.getByRole('link', { name: 'DEMO · Judul Artikel Contoh 01' })).toHaveAttribute('href', '/id/insights/demo-article-01')
  await expect(section.getByRole('link', { name: 'Lihat semua artikel' })).toHaveAttribute('href', '/id/insights')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

// Fixed cover ratios keep crops predictable (Adi, 2026-11-25).
test('Covers keep fixed ratios: main 4:3 beside its text, supporting 16:10 (en)', async ({ page }) => {
  await page.goto('/en')
  const ratio = async (selector: string) => {
    const box = (await page.locator(selector).first().boundingBox())!
    return box.width / box.height
  }
  const wide = (page.viewportSize()?.width ?? 0) >= 768
  expect(await ratio('section#insights .insight-main .insight-cover')).toBeCloseTo(wide ? 4 / 3 : 16 / 10, 1)
  for (const cover of await page.locator('section#insights .insight-supporting .insight-cover').all()) {
    const box = (await cover.boundingBox())!
    expect(box.width / box.height).toBeCloseTo(16 / 10, 1)
  }
})

test('Main article cover sits beside its text and three cards share one row from tablet width (en)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 768, 'Side-by-side layout applies from the tablet breakpoint.')
  await page.goto('/en')
  const cover = (await page.locator('section#insights .insight-main .insight-cover').boundingBox())!
  const body = (await page.locator('section#insights .insight-main .insight-body').boundingBox())!
  expect(cover.x + cover.width).toBeLessThan(body.x)
  // The text spans the cover's height: top and bottom edges line up.
  expect(Math.abs(body.y - cover.y)).toBeLessThanOrEqual(1)
  expect(Math.abs((body.y + body.height) - (cover.y + cover.height))).toBeLessThanOrEqual(1)
  await expect(page.locator('section#insights .insight-main .work-cue')).toHaveCSS('opacity', '1')
  const cards = await page.locator('section#insights .insight-supporting').evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ top, width }) => ({ top, width })))
  expect(cards).toHaveLength(3)
  for (const card of cards) {
    expect(Math.abs(card.top - cards[0].top)).toBeLessThanOrEqual(1)
    expect(Math.abs(card.width - cards[0].width)).toBeLessThanOrEqual(1)
  }
  const main = (await page.locator('section#insights .insight-main').boundingBox())!
  expect(cards[0].top).toBeGreaterThan(main.y + main.height)
})

test('Supporting articles stack in a single column on mobile (en)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, 'Stacked layout applies below the tablet breakpoint.')
  await page.goto('/en')
  const xs = await page.locator('section#insights .insight-card').evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().left)))
  expect(new Set(xs).size).toBe(1)
})
