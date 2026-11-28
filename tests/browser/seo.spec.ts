import { expect, test } from '@playwright/test'

// Q02 (PRD 17): no indexing before launch, a sitemap with both languages and
// no DEMO entries, and structured data only for real content.

test('robots.txt blocks everything before launch', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toMatch(/Disallow: \/\s*$/m)
  expect(robots).not.toContain('Sitemap:')
})

test('sitemap lists the public pages in both languages, without DEMO content', async ({ request }) => {
  const response = await request.get('/sitemap.xml')
  expect(response.status()).toBe(200)
  const xml = await response.text()
  for (const path of ['/id', '/en/work', '/id/insights', '/en/pricing', '/id/contact', '/en/privacy']) expect(xml).toContain(`${path}</loc>`)
  expect(xml).toContain('hreflang="x-default"')
  expect(xml).not.toContain('demo-')
})

test('homepage describes the organization; DEMO pages carry no structured data', async ({ page }) => {
  await page.goto('/id')
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').first().innerHTML())
  expect(data).toMatchObject({ '@type': 'Organization', name: 'PAdi Creative Digital' })
  expect(data.url).toMatch(/\/id$/)
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', /\/id$/)
  await page.goto('/id/insights/demo-article-01')
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)
})

test('every page names itself as canonical, never the homepage (Z01)', async ({ page }) => {
  for (const path of ['/id/contact', '/en/privacy', '/id/terms', '/en/pricing', '/id/work', '/en']) {
    await page.goto(path)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path.replace(/\//g, '\\/')}$`))
  }
  // Not-found pages declare no canonical or language versions.
  await page.goto('/id/tidak-ada')
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})
