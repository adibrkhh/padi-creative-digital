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

test('Supporting articles are compact rows so the main article leads on desktop (en)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1152, 'Columns apply from the desktop breakpoint.')
  await page.goto('/en')
  const [main, column] = await Promise.all([
    page.locator('section#insights .insight-main').boundingBox(),
    page.locator('section#insights .insights-supporting').boundingBox(),
  ])
  expect(column!.height).toBeLessThanOrEqual(main!.height)
  const supporting = page.locator('section#insights .insight-supporting').first()
  const [cover, body] = await Promise.all([supporting.locator('.insight-cover').boundingBox(), supporting.locator('.insight-body').boundingBox()])
  expect(cover!.x + cover!.width).toBeLessThanOrEqual(body!.x)
})
