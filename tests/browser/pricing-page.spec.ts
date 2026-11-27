import { expect, test } from '@playwright/test'

// P02: /pricing without published packages shows the approved lists as
// price-on-request, the pillar anchors and the quotation form.

test('pricing page shows the sections, price on request and fits the screen', async ({ page }) => {
  await page.goto('/id/pricing')
  await expect(page.getByRole('heading', { level: 1, name: 'Harga' })).toBeVisible()
  for (const name of ['Layanan Bulanan (Retainer)', 'Proyek', 'Solusi Khusus']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  await expect(page.locator('#retainer').getByText('Harga berdasarkan penawaran')).toBeVisible()
  await expect(page.locator('#retainer')).toContainText('Pengelolaan Media Sosial')
  // No invented amount anywhere.
  await expect(page.locator('main')).not.toContainText('Rp')
  // Anchors used by the homepage Services links.
  for (const anchor of ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media']) await expect(page.locator(`#${anchor}`)).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('a card or homepage link preselects the package in the quotation form', async ({ page }) => {
  await page.goto('/id/pricing')
  await page.locator('#project').getByRole('link', { name: 'Diskusikan proyek Anda' }).click()
  await expect(page).toHaveURL(/\/id\/pricing\?package=custom-projects#quotation$/, { timeout: 30_000 })
  await expect(page.locator('#contact-package')).toHaveValue('custom-projects')
  await expect(page.locator('#quotation').getByRole('button', { name: 'Kirim permintaan' })).toBeVisible()

  await page.goto('/en/pricing?package=bogus#quotation')
  await expect(page.locator('#contact-package')).toHaveValue('')
  await expect(page.locator('#contact-package option').first()).toHaveText('Not sure yet / please advise')
})
