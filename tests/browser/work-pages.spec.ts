import { expect, test } from '@playwright/test'

// P01: /work list (DEMO projects in development) and the project pages.

test('work list shows every project, filters by service and fits the screen', async ({ page }) => {
  await page.goto('/id/work')
  await expect(page.getByRole('heading', { level: 1, name: 'Portofolio' })).toBeVisible()
  const cards = page.locator('.work-list .work-card')
  await expect(cards).toHaveCount(6)
  const filter = page.getByRole('navigation', { name: 'Filter layanan' })
  await page.waitForLoadState('networkidle')
  await filter.getByRole('link', { name: 'Pembuatan Website' }).click()
  await expect(page).toHaveURL(/\/id\/work\?service=website-development/, { timeout: 30_000 })
  await expect(cards).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.goto('/id/work?service=bogus')
  await expect(cards).toHaveCount(6)
})

test('project pages show Visual Showcase and Case Study, next project and the contact CTA', async ({ page }) => {
  await page.goto('/en/work')
  // Click once the page is interactive (a slow dev server may still be hydrating).
  await page.waitForLoadState('networkidle')
  await page.getByRole('link', { name: 'DEMO · Sample Project 02' }).click()
  await expect(page).toHaveURL(/\/en\/work\/demo-project-02$/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { level: 1, name: 'DEMO · Sample Project 02' })).toBeVisible()
  await expect(page.getByRole('note')).toContainText('DEMO')
  await expect(page.getByRole('heading', { level: 2, name: 'Challenge' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Outcome' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Discuss a Project' })).toHaveAttribute('href', '/en/contact')
  await expect(page.locator('.project-next')).toHaveAttribute('href', '/en/work/demo-project-03')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  // Visual Showcase with a video: never plays by itself.
  await page.goto('/en/work/demo-project-01')
  await expect(page.getByRole('heading', { level: 2, name: 'Challenge' })).toHaveCount(0)
  const video = page.locator('.project-media').first()
  await expect(video).toHaveAttribute('controls', '')
  expect(await video.evaluate((element) => (element as HTMLVideoElement).paused && (element as HTMLVideoElement).muted)).toBe(true)
})

test('a project video loads from YouTube only after play, cut to the chosen part (preview)', async ({ page }) => {
  const thirdParty: string[] = []
  await page.route(/youtube|ytimg|googlevideo|vimeo/, (route) => {
    thirdParty.push(route.request().url())
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>player</title>' })
  })
  await page.goto('/en/work/demo-project-01')
  await page.waitForLoadState('networkidle')
  const play = page.getByRole('button', { name: 'Play video · 0:15, DEMO · Sample Project 01' })
  await expect(play).toBeVisible()
  await expect(play).toContainText('0:15')
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(thirdParty).toEqual([])
  await expect(page.getByRole('link', { name: /Watch the full version on YouTube/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=DEMOclip001')
  await play.click()
  const player = page.locator('iframe.project-video-player')
  await expect(player).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/DEMOclip001?autoplay=1&rel=0&playsinline=1&start=30&end=45')
  await expect(player).toHaveAttribute('title', 'Video: DEMO · Sample Project 01')
  // Social posts are plain links that open the original post.
  const social = page.locator('.project-social')
  await expect(social.getByRole('link', { name: /Instagram/ })).toHaveAttribute('target', '_blank')
  await expect(social.getByRole('link')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  // Projects without a video show no player and no link row.
  await page.goto('/en/work/demo-project-02')
  await expect(page.locator('.project-video')).toHaveCount(0)
  await expect(page.locator('.project-social')).toHaveCount(0)
})

test('unknown project slugs are not found', async ({ page }) => {
  expect((await page.goto('/id/work/tidak-ada'))?.status()).toBe(404)
})
