import { expect, test } from '@playwright/test'

test('Pricing preview shows two quote-only cards without any amount (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#pricing')
  await expect(section.getByRole('heading', { level: 2, name: 'Pilihan Kerja Sama' })).toBeVisible()
  const cards = section.locator('.pricing-card')
  await expect(cards).toHaveCount(2)
  await expect(cards.nth(0).getByRole('heading', { level: 3 })).toHaveText('Layanan Bulanan (Retainer)')
  await expect(cards.nth(0).locator('.pricing-items li')).toHaveCount(4)
  await expect(cards.nth(1).getByRole('heading', { level: 3 })).toHaveText('Proyek Sesuai Kebutuhan')
  await expect(cards.nth(1).locator('.pricing-items li')).toHaveCount(4)
  for (const card of await cards.all()) await expect(card.locator('.pricing-price')).toHaveText('Harga berdasarkan penawaran')
  expect(await section.innerText()).not.toMatch(/Rp|IDR|\d{1,3}(\.\d{3})+/)

  await expect(section.getByRole('link', { name: 'Minta penawaran' })).toHaveAttribute('href', '/id/pricing?package=monthly-retainer#quotation')
  await expect(section.getByRole('link', { name: 'Diskusikan proyek Anda' })).toHaveAttribute('href', '/id/pricing?package=custom-projects#quotation')
  await expect(section.getByRole('link', { name: 'Lihat semua harga' })).toHaveAttribute('href', '/id/pricing')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Pricing preview CTAs share a baseline on wider screens (en)', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 768, 'Cards stack on mobile.')
  await page.goto('/en')
  const tops = await page.locator('section#pricing .pricing-cta').evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().top)))
  expect(tops).toHaveLength(2)
  expect(Math.abs(tops[0] - tops[1])).toBeLessThanOrEqual(1)
  await expect(page.locator('section#pricing .pricing-price').first()).toHaveText('Price on request')
})
