import { expect, test, type Locator, type Page } from '@playwright/test'

function works(page: Page) {
  return page.locator('section#selected-works')
}

async function openHomepage(page: Page, locale: 'id' | 'en') {
  await page.goto(`/${locale}`)
  await expect(works(page).locator('.video-preview').first()).toHaveAttribute('data-hydrated', '')
}

const isPaused = (video: Locator) => video.evaluate((element: HTMLVideoElement) => element.paused)
const isMuted = (video: Locator) => video.evaluate((element: HTMLVideoElement) => element.muted)

test('Selected Works shows six cards with always-visible title and category', async ({ page }) => {
  await openHomepage(page, 'id')
  const section = works(page)
  await expect(section.getByRole('heading', { level: 2, name: 'Proyek Pilihan' })).toBeVisible()
  const viewAll = section.getByRole('link', { name: 'Lihat semua proyek' })
  await expect(viewAll.last()).toBeVisible()
  // Mobile shows only the closing CTA; tablet and desktop also show the header link.
  await expect(viewAll.filter({ visible: true })).toHaveCount((page.viewportSize()?.width ?? 0) < 768 ? 1 : 2)
  for (const link of await viewAll.all()) await expect(link).toHaveAttribute('href', '/id/work')
  const cards = section.locator('.work-card')
  await expect(cards).toHaveCount(6)
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('.work-title')).toBeVisible()
    await expect(card.locator('.work-category')).toBeVisible()
    await expect(card.locator('.demo-badge')).toBeVisible()
  }
  await expect(section.getByRole('link', { name: 'DEMO · Proyek Contoh 03' })).toHaveAttribute('href', '/id/work/demo-project-03')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Desktop rows alternate wide and narrow cards with aligned media', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1152, 'The asymmetric rhythm applies from the desktop breakpoint.')
  await openHomepage(page, 'en')
  const rows = await works(page).locator('.work-media').evaluateAll((media) => {
    const boxes = media.map((element) => element.getBoundingClientRect())
    const pairs = []
    for (let index = 0; index + 1 < boxes.length; index += 2) pairs.push([boxes[index], boxes[index + 1]])
    return pairs.map(([left, right]) => ({
      topGap: Math.abs(left.top - right.top),
      heightGap: Math.abs(left.height - right.height),
      leftWider: left.width > right.width,
    }))
  })
  expect(rows.map((row) => row.leftWider)).toEqual([true, false, true])
  for (const row of rows) {
    expect(row.topGap).toBeLessThanOrEqual(1)
    expect(row.heightGap).toBeLessThanOrEqual(4)
  }
})

test('Smart video preview plays muted only while in view and pauses offscreen or in a hidden tab', async ({ page }) => {
  await openHomepage(page, 'en')
  const video = works(page).locator('[data-project="demo-project-01"] video')
  await video.scrollIntoViewIfNeeded()
  await expect.poll(() => isPaused(video)).toBe(false)
  expect(await isMuted(video)).toBe(true)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect.poll(() => isPaused(video)).toBe(true)

  await video.scrollIntoViewIfNeeded()
  await expect.poll(() => isPaused(video)).toBe(false)
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect.poll(() => isPaused(video)).toBe(true)
})

test('Only one preview is audible at a time', async ({ page }) => {
  await openHomepage(page, 'en')
  const first = works(page).locator('[data-project="demo-project-01"]')
  const second = works(page).locator('[data-project="demo-project-04"]')
  const firstToggle = first.getByRole('button', { name: 'Video sound: DEMO · Sample Project 01' })
  const secondToggle = second.getByRole('button', { name: 'Video sound: DEMO · Sample Project 04' })

  await firstToggle.scrollIntoViewIfNeeded()
  await firstToggle.click()
  await expect(firstToggle).toHaveAttribute('aria-pressed', 'true')
  expect(await isMuted(first.locator('video'))).toBe(false)

  await secondToggle.scrollIntoViewIfNeeded()
  await secondToggle.click()
  await expect(secondToggle).toHaveAttribute('aria-pressed', 'true')
  await expect(firstToggle).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => isMuted(first.locator('video'))).toBe(true)
  expect(await isMuted(second.locator('video'))).toBe(false)

  // The toggle is its own control: activating it does not follow the card link.
  await expect(page).toHaveURL(/\/en$/)
})

test('Reduced motion shows posters without autoplay or sound controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHomepage(page, 'en')
  const video = works(page).locator('[data-project="demo-project-01"] video')
  await video.scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  expect(await isPaused(video)).toBe(true)
  await expect(works(page).locator('.sound-toggle')).toHaveCount(0)
})

test('"Watch full" opens the full video with sound; Close and Esc close it', async ({ page }) => {
  await openHomepage(page, 'id')
  const card = works(page).locator('[data-project="demo-project-01"]')
  await card.scrollIntoViewIfNeeded()
  await card.getByRole('button', { name: 'Tonton lengkap: DEMO · Proyek Contoh 01' }).click()
  const dialog = page.getByRole('dialog', { name: 'DEMO · Proyek Contoh 01' })
  await expect(dialog).toBeVisible()
  const video = dialog.locator('video')
  await expect(video).toHaveAttribute('controls', '')
  expect(await isMuted(video)).toBe(false)
  await dialog.getByRole('button', { name: 'Tutup' }).click()
  await expect(dialog).toHaveCount(0)

  await card.getByRole('button', { name: 'Tonton lengkap: DEMO · Proyek Contoh 01' }).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('"View" opens the large image and the backdrop closes it', async ({ page }) => {
  await openHomepage(page, 'en')
  const card = works(page).locator('[data-project="demo-project-02"]')
  await card.scrollIntoViewIfNeeded()
  await card.hover()
  await card.getByRole('button', { name: 'View image: DEMO · Sample Project 02' }).click()
  const dialog = page.getByRole('dialog', { name: 'DEMO · Sample Project 02' })
  await expect(dialog.locator('img')).toBeVisible()
  const viewport = page.viewportSize()!
  await page.mouse.click(2, viewport.height - 2)
  await expect(dialog).toHaveCount(0)
  // The card itself still links to the project page.
  await expect(card.getByRole('link', { name: 'DEMO · Sample Project 02' })).toHaveAttribute('href', '/en/work/demo-project-02')
})

test('A click anywhere on the picture or video opens its modal and stays on the page (P08 revision)', async ({ page }) => {
  await openHomepage(page, 'en')
  for (const [slug, kind] of [['demo-project-02', 'img'], ['demo-project-01', 'video']] as const) {
    const card = works(page).locator(`[data-project="${slug}"]`)
    await card.scrollIntoViewIfNeeded()
    await card.locator('.work-media').click({ position: { x: 24, y: 24 } })
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator(kind)).toBeVisible()
    await expect(page).toHaveURL(/\/en$/)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})
