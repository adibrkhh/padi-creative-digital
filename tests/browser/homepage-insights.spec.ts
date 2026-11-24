import { expect, test } from '@playwright/test'

test('Insights preview shows one main and two supporting articles (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#insights')
  await expect(section.getByRole('heading', { level: 2, name: 'Artikel Terbaru' })).toBeVisible()
  await expect(section.locator('.insight-main')).toHaveCount(1)
  await expect(section.locator('.insight-supporting')).toHaveCount(2)
  await expect(section.locator('.insight-main .insight-excerpt')).toBeVisible()
  await expect(section.locator('.demo-badge')).toHaveCount(3)
  await expect(section.getByRole('link', { name: 'DEMO · Judul Artikel Contoh 01' })).toHaveAttribute('href', '/id/insights/demo-article-01')
  await expect(section.getByRole('link', { name: 'Lihat semua artikel' })).toHaveAttribute('href', '/id/insights')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Main article sits beside the supporting column on desktop (en)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1152, 'Columns apply from the desktop breakpoint.')
  await page.goto('/en')
  const [main, column] = await Promise.all([
    page.locator('section#insights .insight-main').boundingBox(),
    page.locator('section#insights .insights-supporting').boundingBox(),
  ])
  expect(main!.x + main!.width).toBeLessThanOrEqual(column!.x)
  expect(Math.abs(main!.y - column!.y)).toBeLessThanOrEqual(1)
  expect(main!.width).toBeGreaterThan(column!.width)
})

for (const width of [1152, 1280, 1440]) test(`Supporting articles fill the column beside the main article with no empty space at ${width}px (en)`, async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1152, 'Columns apply from the desktop breakpoint.')
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/en')
  // Measure the main article's content (cover top to excerpt bottom), not its
  // grid box, which stretches to the row height.
  const cover = (await page.locator('section#insights .insight-main .insight-cover').boundingBox())!
  const body = (await page.locator('section#insights .insight-main .insight-body').boundingBox())!
  const column = (await page.locator('section#insights .insights-supporting').boundingBox())!
  // Both columns start and end on the same lines.
  expect(Math.abs(column.y - cover.y)).toBeLessThanOrEqual(1)
  expect(Math.abs((column.y + column.height) - (body.y + body.height))).toBeLessThanOrEqual(2)
  // Each supporting article fills its row: no gap below its text.
  const gaps = await page.locator('section#insights .insights-supporting > div').evaluateAll((rows) => rows.map((row) => {
    const body = row.querySelector('.insight-body')!.getBoundingClientRect()
    return Math.round(row.getBoundingClientRect().bottom - body.bottom)
  }))
  expect(gaps).toHaveLength(2)
  for (const gap of gaps) expect(gap).toBeLessThanOrEqual(1)
})
