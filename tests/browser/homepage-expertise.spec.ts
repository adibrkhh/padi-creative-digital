import { expect, test, type Page } from '@playwright/test'

function expertise(page: Page) {
  return page.locator('section#expertise')
}

// Interact only after React hydrates the accordion: a click on the
// server-rendered button before that is dropped (seen on slower CI runners).
async function openHomepage(page: Page, locale: 'id' | 'en') {
  await page.goto(`/${locale}`)
  await expect(expertise(page)).toHaveAttribute('data-hydrated', '')
}

test('Expertise shows four closed pillars and opens only one at a time', async ({ page }) => {
  await openHomepage(page, 'en')
  const section = expertise(page)
  await expect(section.getByRole('heading', { level: 2, name: 'Our Expertise' })).toBeVisible()
  const triggers = section.getByRole('button')
  await expect(triggers).toHaveCount(4)
  for (const trigger of await triggers.all()) await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await expect(section.getByRole('region')).toHaveCount(0)

  await triggers.nth(0).click()
  await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')
  const firstPanel = section.getByRole('region', { name: 'Digital Marketing & Growth' })
  await expect(firstPanel.getByRole('listitem')).toHaveCount(5)
  await expect(firstPanel.getByText('Meta Ads Management')).toBeVisible()
  await expect(firstPanel.locator('.expertise-summary')).toHaveText('Paid advertising, strategy and analytics to reach the right audience and measure results.')

  await triggers.nth(2).click()
  await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'false')
  await expect(triggers.nth(2)).toHaveAttribute('aria-expanded', 'true')
  await expect(section.getByRole('region')).toHaveCount(1)

  await triggers.nth(2).click()
  await expect(section.getByRole('region')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Expertise links each pillar to its pricing section', async ({ page }) => {
  await openHomepage(page, 'id')
  const section = expertise(page)
  await section.getByRole('button', { name: /Konten & Media Sosial/ }).click()
  const link = section.getByRole('link', { name: 'Lihat harga layanan' })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', '/id/pricing#content-social-media')
})

test('Expertise accordion is fully keyboard operable', async ({ page }) => {
  await openHomepage(page, 'en')
  const triggers = expertise(page).getByRole('button')
  await triggers.nth(0).focus()
  await page.keyboard.press('Enter')
  await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'true')

  await page.keyboard.press('ArrowDown')
  await expect(triggers.nth(1)).toBeFocused()
  await page.keyboard.press(' ')
  await expect(triggers.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(triggers.nth(0)).toHaveAttribute('aria-expanded', 'false')

  await page.keyboard.press('End')
  await expect(triggers.nth(3)).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(triggers.nth(0)).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(triggers.nth(3)).toBeFocused()
  await page.keyboard.press('Home')
  await expect(triggers.nth(0)).toBeFocused()
})

test('header Expertise link lands on the Expertise section', async ({ page }) => {
  await page.goto('/id')
  if ((page.viewportSize()?.width ?? 0) < 1152) await page.getByText('Menu', { exact: true }).click()
  await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Layanan' }).first().click()
  await expect(page).toHaveURL(/\/id#expertise$/)
  await expect(expertise(page).getByRole('heading', { level: 2, name: 'Layanan Kami' })).toBeInViewport()
})

test('Expertise service rules are exactly as tall as their own text', async ({ page }) => {
  await openHomepage(page, 'id')
  const triggers = expertise(page).getByRole('button')
  for (let index = 0; index < 4; index += 1) {
    await triggers.nth(index).click()
    await expect(triggers.nth(index)).toHaveAttribute('aria-expanded', 'true')
    const mismatches = await expertise(page).locator('.expertise-panel:not([hidden]) .expertise-services li').evaluateAll((items) =>
      items.flatMap((item) => {
        // Expected height = rendered text lines × line height. A stretched grid
        // item (neighbour wraps to more lines) is taller than that.
        const range = document.createRange()
        range.selectNodeContents(item)
        const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size
        const expected = lines * Number.parseFloat(getComputedStyle(item).lineHeight)
        const difference = item.getBoundingClientRect().height - expected
        return Math.abs(difference) > 1 ? [`${item.textContent}: ${difference.toFixed(1)}px off its ${lines}-line text`] : []
      }))
    expect(mismatches).toEqual([])
  }
})
