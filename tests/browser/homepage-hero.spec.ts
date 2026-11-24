import { expect, test, type Page } from '@playwright/test'

const desktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1152

async function openHomepage(page: Page, locale: 'id' | 'en') {
  await page.goto(`/${locale}`)
  await expect(page.locator('.hero-gallery')).toHaveAttribute('data-hydrated', '')
}

test('Hero shows the approved headline, descriptor and dual CTA (id)', async ({ page }) => {
  await openHomepage(page, 'id')
  const hero = page.locator('section.hero')
  await expect(hero.getByRole('heading', { level: 1, name: 'Ide kreatif. Dampak nyata.' })).toBeVisible()
  await expect(hero.getByRole('link', { name: 'Jelajahi Karya' })).toHaveAttribute('href', '/id/work')
  await expect(hero.getByRole('link', { name: 'Diskusikan Proyek' })).toHaveAttribute('href', '/id/contact')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Hero CTAs are localized (en)', async ({ page }) => {
  await openHomepage(page, 'en')
  const hero = page.locator('section.hero')
  await expect(hero.getByRole('heading', { level: 1, name: 'Creative ideas. Real impact.' })).toBeVisible()
  await expect(hero.getByRole('link', { name: 'Explore Our Work' })).toHaveAttribute('href', '/en/work')
  await expect(hero.getByRole('link', { name: 'Discuss a Project' })).toHaveAttribute('href', '/en/contact')
})

test('Hero gallery shows three labeled DEMO media with alt text', async ({ page }) => {
  await openHomepage(page, 'en')
  const gallery = page.getByRole('region', { name: 'Featured gallery' })
  const slides = gallery.locator('.hero-slide')
  await expect(slides).toHaveCount(3)
  await expect(gallery.getByRole('img', { name: /DEMO placeholder — hero media 0[123]/ })).toHaveCount(3)
  await expect(gallery.locator('.demo-badge')).toHaveCount(3)
  if (desktop(page)) {
    // Desktop composition: all three media laid out (no horizontal scrolling).
    const layout = await gallery.locator('.hero-track').evaluate((track) => ({
      scrollable: track.scrollWidth > track.clientWidth + 1,
      clipped: [...track.children].some((slide) => {
        const box = slide.getBoundingClientRect()
        const area = track.getBoundingClientRect()
        return box.left < area.left - 1 || box.right > area.right + 1 || box.width === 0
      }),
    }))
    expect(layout).toEqual({ scrollable: false, clipped: false })
    await expect(gallery.locator('.hero-controls')).toBeHidden()
  }
})

test('Hero gallery is swipeable with indicators and previous/next controls on smaller screens', async ({ page }) => {
  test.skip(desktop(page), 'Desktop shows all media in a composition without carousel controls.')
  await openHomepage(page, 'id')
  const gallery = page.getByRole('region', { name: 'Galeri pilihan' })
  const indicators = gallery.locator('.hero-indicator')
  const previous = gallery.getByRole('button', { name: 'Media sebelumnya' })
  const next = gallery.getByRole('button', { name: 'Media berikutnya' })
  await expect(indicators).toHaveCount(3)
  await expect(indicators.nth(0)).toHaveAttribute('aria-current', 'true')
  await expect(previous).toBeDisabled()

  await next.click()
  await expect(indicators.nth(1)).toHaveAttribute('aria-current', 'true')
  // The second slide is snapped to the start of the track.
  await expect.poll(() => gallery.locator('.hero-track').evaluate((track) => {
    const [first, second] = [...track.children] as HTMLElement[]
    return Math.abs(track.scrollLeft - (second.offsetLeft - first.offsetLeft)) <= 2
  })).toBe(true)

  await indicators.nth(2).click()
  await expect(indicators.nth(2)).toHaveAttribute('aria-current', 'true')
  await expect(next).toBeDisabled()
  // The last slide stays current once scrolling settles at the end of the track.
  await page.waitForTimeout(800)
  await expect(indicators.nth(2)).toHaveAttribute('aria-current', 'true')

  // Touch-style swipe: scrolling the track updates the indicator.
  await gallery.locator('.hero-track').evaluate((track) => track.scrollTo({ left: 0, behavior: 'instant' }))
  await expect(indicators.nth(0)).toHaveAttribute('aria-current', 'true')

  // Keyboard: arrow keys move between media while focus is in the gallery.
  await next.focus()
  await page.keyboard.press('ArrowRight')
  await expect(indicators.nth(1)).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('ArrowLeft')
  await expect(indicators.nth(0)).toHaveAttribute('aria-current', 'true')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
