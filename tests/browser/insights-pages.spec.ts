import { expect, test } from '@playwright/test'

// P03: /insights index (DEMO articles in development) and the article page.

test('insights index lists articles, filters by category and fits the screen', async ({ page }) => {
  await page.goto('/id/insights')
  await expect(page.getByRole('heading', { level: 1, name: 'Artikel' })).toBeVisible()
  const cards = page.locator('.insights-list .insight-card')
  await expect(cards).toHaveCount(4)
  const filter = page.getByRole('navigation', { name: 'Kategori artikel' })
  await expect(filter.getByRole('link', { name: 'Semua' })).toHaveAttribute('aria-current', 'page')
  await page.waitForLoadState('networkidle')
  await filter.getByRole('link').nth(2).click()
  await expect(page).toHaveURL(/\/id\/insights\?category=/, { timeout: 30_000 })
  await expect(cards).toHaveCount(1)
  await expect(filter.getByRole('link').nth(2)).toHaveAttribute('aria-current', 'page')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.goto('/id/insights?category=tidak-ada')
  await expect(page.getByText('Belum ada artikel di kategori ini.')).toBeVisible()
})

test('article page shows the labelled DEMO article, body and related articles', async ({ page }) => {
  await page.goto('/en/insights')
  // Click once the page is interactive (a slow dev server may still be hydrating).
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: 'DEMO · Sample Article Title 01' }).click()
  // The dev server compiles the article route on first use: allow it time.
  await expect(page).toHaveURL(/\/en\/insights\/demo-article-01$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'DEMO · Sample Article Title 01' })).toBeVisible()
  await expect(page.getByRole('note')).toContainText('DEMO')
  await expect(page.locator('.article-prose h2')).toHaveText('DEMO · Sample subheading')
  await expect(page.locator('.article-prose strong')).toHaveText('bold text')
  await expect(page.locator('.article-related .insight-card')).toHaveCount(3)
  // Still pre-launch: the whole site is noindex (DEMO is withheld from Production builds).
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('link', { name: '← All insights' }).click()
  await expect(page).toHaveURL(/\/en\/insights$/, { timeout: 30_000 })
})

test('unknown or malformed article slugs are not found', async ({ page }) => {
  expect((await page.goto('/id/insights/tidak-ada'))?.status()).toBe(404)
  expect((await page.goto('/id/insights/Bad%20Slug'))?.status()).toBe(404)
})
