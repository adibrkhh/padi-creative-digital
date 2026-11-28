import { expect, test } from '@playwright/test'

// C06: "The Leadership" carousel (static content: initials, PENDING in development).
test('About Us introduces both founders with roles (id)', async ({ page }) => {
  await page.goto('/id')
  const section = page.locator('section#studio')
  await expect(section.getByRole('heading', { level: 2, name: 'Orang-orang di balik PAdi Creative Digital.' })).toBeVisible()
  await expect(section.locator('.editorial-kicker')).toHaveText('Tentang Kami')
  await expect(section.getByRole('heading', { level: 3, name: 'Adi', exact: true })).toBeVisible()
  await expect(section.locator('.leader-slide[data-active="true"]').getByText('Founder & Digital Strategist')).toBeVisible()
  await expect(section.locator('.leader-slide[data-active="true"]')).toHaveAttribute('aria-label', '1 dari 2: Adi')
  await expect(section.getByRole('img', { name: 'Adi: Foto asli — PENDING' })).toBeVisible()
  await expect(section.locator('img')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('carousel loops in center mode with arrows, keys and the side cards (en)', async ({ page }) => {
  await page.goto('/en')
  const section = page.locator('section#studio')
  const active = section.locator('.leader-slide[data-active="true"]')
  const before = section.locator('.leader-slide[data-side="before"]:not([data-far])')
  const after = section.locator('.leader-slide[data-side="after"]:not([data-far])')
  const previous = section.getByRole('button', { name: 'Previous profile' })
  const next = section.getByRole('button', { name: 'Next profile' })
  // Click once React has hydrated the carousel (a slow dev server may still be hydrating).
  await expect(section.getByRole('region', { name: 'Founder profiles' })).toHaveAttribute('data-hydrated', '')
  await expect(active).toHaveAttribute('aria-label', '1 of 2: Adi')
  // Center mode, going round: with two people the other one waits on both sides.
  await expect(before).toHaveAttribute('data-person', 'poetrie')
  await expect(after).toHaveAttribute('data-person', 'poetrie')
  // Only the middle card is read out or reachable with Tab.
  await expect(section.getByRole('group')).toHaveCount(1)
  await expect(after.locator('article')).toHaveAttribute('inert', '')

  await next.click()
  await expect(active).toHaveAttribute('aria-label', '2 of 2: Poetrie')
  await expect(section.locator('[aria-live="polite"]')).toHaveText('2 of 2: Poetrie')
  await expect(after).toHaveAttribute('data-person', 'adi')
  await next.click()
  await expect(active).toHaveAttribute('aria-label', '1 of 2: Adi')
  await previous.click()
  await expect(active).toHaveAttribute('aria-label', '2 of 2: Poetrie')

  // Phones swipe instead (checked end to end); the peeking edge is narrow there.
  // dispatchEvent: a real click would first scroll the native strip to bring the card into view.
  if ((page.viewportSize()?.width ?? 0) >= 768) await after.locator('.leader-peek').dispatchEvent('click')
  else await previous.click()
  await expect(active).toHaveAttribute('aria-label', '1 of 2: Adi')

  await next.focus()
  await page.keyboard.press('ArrowRight')
  await expect(active).toHaveAttribute('aria-label', '2 of 2: Poetrie')
  await expect(next).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(active).toHaveAttribute('aria-label', '1 of 2: Adi')
  await page.keyboard.press('ArrowLeft')
  await expect(active).toHaveAttribute('aria-label', '2 of 2: Poetrie')
})

test('header Studio link lands on the About Us section', async ({ page }) => {
  await page.goto('/en')
  if ((page.viewportSize()?.width ?? 0) < 1152) await page.getByText('Menu', { exact: true }).click()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Studio' }).first().click()
  await expect(page).toHaveURL(/\/en#studio$/)
  await expect(page.locator('section#studio').getByRole('heading', { level: 2, name: 'The people behind PAdi Creative Digital.' })).toBeInViewport()
})
