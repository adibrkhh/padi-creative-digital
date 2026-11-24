import { expect, test } from '@playwright/test'

test('Studio introduces both founders with roles (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#studio')
  await expect(section.getByRole('heading', { level: 2, name: 'Kenali Studio Kami' })).toBeVisible()
  await expect(section.getByRole('heading', { level: 3, name: 'Adi', exact: true })).toBeVisible()
  await expect(section.getByRole('heading', { level: 3, name: 'Poetrie' })).toBeVisible()
  await expect(section.getByText('Founder & Digital Strategist')).toBeVisible()
  await expect(section.getByText('Creative Partner')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Studio portrait is a labeled PENDING slot without people imagery (en)', async ({ page }) => {
  await page.goto('/en')
  const portrait = page.locator('section#studio .studio-portrait')
  await expect(portrait.getByRole('img', { name: 'Authentic photo of Adi & Poetrie — PENDING' })).toBeVisible()
  await expect(portrait.getByText('PENDING', { exact: true })).toBeVisible()
  await expect(portrait.locator('img')).toHaveCount(0)
})

test('header Studio link lands on the Studio section', async ({ page }) => {
  await page.goto('/en')
  if ((page.viewportSize()?.width ?? 0) < 1152) await page.getByText('Menu', { exact: true }).click()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Studio' }).first().click()
  await expect(page).toHaveURL(/\/en#studio$/)
  await expect(page.locator('section#studio').getByRole('heading', { level: 2, name: 'The Studio' })).toBeInViewport()
})
