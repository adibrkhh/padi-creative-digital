import { expect, test } from '@playwright/test'

const sections = {
  id: { heading: 'Cara Kami Bekerja', first: 'Pengenalan Bisnis', last: 'Serah Terima & Pengembangan' },
  en: { heading: 'How We Work', first: 'Discover', last: 'Deliver & Grow' },
} as const

for (const [locale, copy] of Object.entries(sections)) {
  test(`How We Work shows all five steps with descriptions (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`)
    const section = page.locator('section#how-we-work')
    await expect(section.getByRole('heading', { level: 2, name: copy.heading })).toBeVisible()

    const steps = section.getByRole('list').getByRole('listitem')
    await expect(steps).toHaveCount(5)
    await expect(steps.first().getByRole('heading', { level: 3 })).toHaveText(copy.first)
    await expect(steps.last().getByRole('heading', { level: 3 })).toHaveText(copy.last)

    // PRD 08: descriptions are readable without any interaction.
    for (const step of await steps.all()) {
      await step.scrollIntoViewIfNeeded()
      const description = step.locator('.process-step-description')
      await expect(description).toBeVisible()
      expect((await description.textContent())?.trim().length).toBeGreaterThan(10)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}

test('How We Work is fully opaque without scrolling when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en')
  const opacities = await page.locator('section#how-we-work .process-step').evaluateAll((steps) =>
    steps.map((step) => Number.parseFloat(getComputedStyle(step).opacity)))
  expect(opacities).toHaveLength(5)
  expect(opacities.every((opacity) => opacity === 1)).toBe(true)
})

test('How We Work never fully hides text before it scrolls into view', async ({ page }) => {
  await page.goto('/en')
  const lowest = await page.locator('section#how-we-work .process-step').evaluateAll((steps) =>
    Math.min(...steps.map((step) => Number.parseFloat(getComputedStyle(step).opacity))))
  expect(lowest).toBeGreaterThanOrEqual(0.3)
})

test('How We Work renders in dark theme with readable text', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('padi-theme', 'dark'))
  await page.goto('/id')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const [text, background] = await page.locator('section#how-we-work .process-step-title').first().evaluate((element) => [
    getComputedStyle(element).color,
    getComputedStyle(document.body).backgroundColor,
  ])
  expect(text).not.toBe(background)
  await expect(page.locator('section#how-we-work .process-step')).toHaveCount(5)
})
