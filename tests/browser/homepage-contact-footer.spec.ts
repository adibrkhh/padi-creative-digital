import { expect, test } from '@playwright/test'

test('Contact CTA shows the PRD heading and links to the contact page (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#contact')
  await expect(section.getByRole('heading', { level: 2, name: 'Punya ide? Mari wujudkan bersama.' })).toBeVisible()
  await expect(section.getByRole('link', { name: 'Diskusikan Proyek' })).toHaveAttribute('href', '/id/contact')
  // No approved WhatsApp number yet: no WhatsApp link, only a PENDING note.
  await expect(section.locator('a[href*="wa.me"], a[href*="whatsapp"]')).toHaveCount(0)
  await expect(section.locator('.pending-note')).toContainText('PENDING')
})

test('Footer has navigation, service shortcuts, legal links and no external links (en)', async ({ page }) => {
  await page.goto('/en')
  const footer = page.locator('footer.site-footer')
  const nav = footer.getByRole('navigation', { name: 'Footer navigation' })
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/en/work')
  await expect(nav.getByRole('link', { name: 'Website & Development' })).toHaveAttribute('href', '/en/pricing#website-development')
  await expect(nav.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/en/contact')
  await expect(footer.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/en/privacy')
  await expect(footer.getByRole('link', { name: 'Terms & Conditions' })).toHaveAttribute('href', '/en/terms')
  await expect(footer.locator('.footer-pending').first()).toContainText('PENDING')
  // PENDING items are plain text, never links; no unverified external accounts.
  await expect(footer.locator('.footer-pending a')).toHaveCount(0)
  await expect(footer.locator('a[href^="http"]')).toHaveCount(0)
  await expect(footer.locator('.footer-copyright')).toContainText(`© ${new Date().getFullYear()} PAdi Creative Digital`)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Back to top returns to the top of the page', async ({ page }) => {
  await page.goto('/en')
  const link = page.locator('footer.site-footer .footer-top-link')
  await link.scrollIntoViewIfNeeded()
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
  await link.click()
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThanOrEqual(1)
})

test('Footer is translated (id)', async ({ page }) => {
  await page.goto('/id')
  const footer = page.locator('footer.site-footer')
  await expect(footer.getByRole('navigation', { name: 'Navigasi footer' })).toBeVisible()
  await expect(footer.getByRole('link', { name: 'Kebijakan Privasi' })).toHaveAttribute('href', '/id/privacy')
  await expect(footer.getByRole('link', { name: 'Kembali ke atas' })).toHaveAttribute('href', '#top')
})
