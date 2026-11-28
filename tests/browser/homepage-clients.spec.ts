import { expect, test, type Page } from '@playwright/test'

// PRD 07, revised by Adi (2026-11-28): every logo in a dual-row marquee
// (rows drift in opposite directions), no category filter.
function clients(page: Page) {
  return page.locator('section#clients')
}

async function openHomepage(page: Page, locale: 'id' | 'en') {
  await page.goto(`/${locale}`)
  await expect(clients(page)).toHaveAttribute('data-hydrated', '')
}

test('Clients run in two rows in opposite directions, each logo named once (id)', async ({ page }) => {
  await openHomepage(page, 'id')
  const section = clients(page)
  await expect(section.getByRole('heading', { level: 2, name: /Klien & Pengalaman/ })).toBeVisible()
  await expect(section.getByRole('button', { name: 'Semua' })).toHaveCount(0)
  const rows = section.locator('.clients-row')
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(0)).toHaveAttribute('data-direction', 'left')
  await expect(rows.nth(1)).toHaveAttribute('data-direction', 'right')
  // Screen readers get each of the eight DEMO logos once; the copies that
  // make the loop seamless are hidden from them.
  const region = section.getByRole('region', { name: 'Logo klien dan pengalaman' })
  await expect(region.getByRole('img')).toHaveCount(8)
  // Logos stay small: the section does not cost much scrolling.
  const height = await section.locator('.clients-marquee').evaluate((element) => element.getBoundingClientRect().height)
  expect(height).toBeLessThan(200)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('The logos move, and pause with the button, on hover and with reduced motion (en)', async ({ page }) => {
  await openHomepage(page, 'en')
  const section = clients(page)
  const track = section.locator('.clients-track').first()
  await section.scrollIntoViewIfNeeded()
  const x = () => track.evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m41)
  const start = await x()
  await page.waitForTimeout(400)
  expect(await x()).not.toBe(start)

  await section.getByRole('button', { name: 'Pause' }).click()
  await expect(section.getByRole('button', { name: 'Play' })).toBeVisible()
  const paused = await x()
  await page.waitForTimeout(400)
  expect(await x()).toBe(paused)
  await section.getByRole('button', { name: 'Play' }).click()
  await expect(section.getByRole('button', { name: 'Pause' })).toBeVisible()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await track.evaluate((element) => getComputedStyle(element).animationName)).toBe('none')
  await expect(section.locator('.clients-pause')).toBeHidden()
  await expect(section.locator('.client-item[aria-hidden="true"]').first()).toBeHidden()
})

test('Logos are labeled DEMO once and no empty testimonials block is rendered', async ({ page }) => {
  await openHomepage(page, 'en')
  const section = clients(page)
  await expect(section.getByRole('img', { name: /^DEMO Logo 0[1-8]$/ })).toHaveCount(8)
  await expect(section.locator('.demo-badge')).toHaveCount(1)
  await expect(section.locator('.testimonials')).toHaveCount(0)
})
