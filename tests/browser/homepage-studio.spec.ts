import { expect, test } from '@playwright/test'

// C06: "The Leadership" carousel (static content: initials, PENDING in development).
test('About Us introduces both founders with roles (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#studio')
  await expect(section.getByRole('heading', { level: 2, name: 'Orang-orang di balik PAdi Creative Digital.' })).toBeVisible()
  await expect(section.locator('.editorial-kicker')).toHaveText('Tentang Kami')
  await expect(section.getByRole('heading', { level: 3, name: 'Adi', exact: true })).toBeVisible()
  await expect(section.getByText('Founder & Digital Strategist')).toBeVisible()
  await expect(section.getByRole('group', { name: '2 dari 2: Poetrie' })).toBeAttached()
  await expect(section.getByRole('img', { name: 'Adi: Foto asli — PENDING' })).toBeVisible()
  await expect(section.locator('img')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Leadership carousel moves with arrows, keys and the side card (en)', async ({ page }) => {
  await page.goto('/en')
  const section = page.locator('section#studio')
  const first = section.getByRole('group', { name: '1 of 2: Adi' })
  const second = section.getByRole('group', { name: '2 of 2: Poetrie' })
  const previous = section.getByRole('button', { name: 'Previous profile' })
  const next = section.getByRole('button', { name: 'Next profile' })
  // Click once React has hydrated the carousel (a slow dev server may still be hydrating).
  await expect(section.getByRole('region', { name: 'Founder profiles' })).toHaveAttribute('data-hydrated', '')
  await expect(first).toHaveAttribute('data-active', 'true')
  // The inactive card cannot be tabbed into.
  await expect(second.locator('article')).toHaveAttribute('inert', '')

  await next.click()
  await expect(second).toHaveAttribute('data-active', 'true')
  await expect(section.locator('[aria-live="polite"]')).toHaveText('2 of 2: Poetrie')
  // The arrows go round: after the last card comes the first again.
  await next.click()
  await expect(first).toHaveAttribute('data-active', 'true')
  await previous.click()
  await expect(second).toHaveAttribute('data-active', 'true')

  // Phones swipe instead (checked end to end); the peeking edge is narrow there.
  if ((page.viewportSize()?.width ?? 0) >= 768) await section.getByRole('button', { name: "Show Adi's profile" }).click()
  else await previous.click()
  await expect(first).toHaveAttribute('data-active', 'true')

  await next.focus()
  await page.keyboard.press('ArrowRight')
  await expect(second).toHaveAttribute('data-active', 'true')
  await expect(next).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(first).toHaveAttribute('data-active', 'true')
  await page.keyboard.press('ArrowLeft')
  await expect(second).toHaveAttribute('data-active', 'true')
})

test('header Studio link lands on the About Us section', async ({ page }) => {
  await page.goto('/en')
  if ((page.viewportSize()?.width ?? 0) < 1152) await page.getByText('Menu', { exact: true }).click()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Studio' }).first().click()
  await expect(page).toHaveURL(/\/en#studio$/)
  await expect(page.locator('section#studio').getByRole('heading', { level: 2, name: 'The people behind PAdi Creative Digital.' })).toBeInViewport()
})
