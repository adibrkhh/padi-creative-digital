import { expect, test, type Page } from '@playwright/test'

function clients(page: Page) {
  return page.locator('section#clients')
}

async function openHomepage(page: Page, locale: 'id' | 'en') {
  await page.goto(`/${locale}`)
  await expect(clients(page)).toHaveAttribute('data-hydrated', '')
}

test('Clients filter in place and announce the result count (id)', async ({ page }) => {
  await openHomepage(page, 'id')
  const section = clients(page)
  await expect(section.getByRole('heading', { level: 2, name: 'Klien & Pengalaman' })).toBeVisible()
  const group = section.getByRole('group', { name: 'Saring berdasarkan kategori' })
  const tiles = section.locator('.client-tile')
  await expect(group.getByRole('button', { name: 'Semua' })).toHaveAttribute('aria-pressed', 'true')
  await expect(tiles).toHaveCount(8)
  await expect(section.getByRole('status')).toHaveText('Menampilkan 8 nama')

  const url = page.url()
  await group.getByRole('button', { name: 'Pengalaman Founder' }).click()
  await expect(tiles).toHaveCount(3)
  for (const tile of await tiles.all()) {
    await expect(tile).toHaveAttribute('data-category', 'founder-experience')
    await expect(tile.locator('.client-category')).toHaveText('Pengalaman Founder')
  }
  await expect(section.getByRole('status')).toHaveText('Menampilkan 3 nama')
  await expect(group.getByRole('button', { name: 'Semua' })).toHaveAttribute('aria-pressed', 'false')
  expect(page.url()).toBe(url)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Clients filters work with the keyboard (en)', async ({ page }) => {
  await openHomepage(page, 'en')
  const group = clients(page).getByRole('group', { name: 'Filter by category' })
  await group.getByRole('button', { name: 'All' }).focus()
  await page.keyboard.press('Tab')
  await expect(group.getByRole('button', { name: 'Studio Clients' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(clients(page).locator('.client-tile')).toHaveCount(3)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press(' ')
  await expect(group.getByRole('button', { name: 'Creative Collaborations' })).toHaveAttribute('aria-pressed', 'true')
  await expect(clients(page).locator('.client-tile')).toHaveCount(2)
})

test('Logos are labeled DEMO and no empty testimonials block is rendered', async ({ page }) => {
  await openHomepage(page, 'en')
  const section = clients(page)
  await expect(section.getByRole('img', { name: /^DEMO Logo 0[1-8]$/ })).toHaveCount(8)
  await expect(section.locator('.demo-badge')).toHaveCount(8)
  await expect(section.locator('.testimonials')).toHaveCount(0)
})

test('Filtered grid leaves no filled empty cells and filters stay on one row on mobile', async ({ page }) => {
  await openHomepage(page, 'en')
  const section = clients(page)
  await section.getByRole('button', { name: 'Founder Experience' }).click()
  await expect(section.locator('.client-tile')).toHaveCount(3)
  // The grid container itself paints nothing behind empty cells.
  expect(await section.locator('.clients-grid').evaluate((grid) => getComputedStyle(grid).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
  if ((page.viewportSize()?.width ?? 0) < 768) {
    const tops = await section.locator('.clients-filter').evaluateAll((buttons) => new Set(buttons.map((button) => Math.round(button.getBoundingClientRect().top))).size)
    expect(tops).toBe(1)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
