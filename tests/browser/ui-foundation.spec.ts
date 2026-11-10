import { expect, test } from '@playwright/test'

async function openMobileMenuIfNeeded(page: import('@playwright/test').Page) {
  if ((page.viewportSize()?.width ?? 0) < 1024) await page.getByText('Menu', { exact: true }).click()
}

test('root honors a saved locale cookie and explicit locales have correct document language', async ({ context, page }) => {
  await context.addCookies([{ name: 'padi-locale', value: 'en', domain: '127.0.0.1', path: '/' }])
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Creative ideas. Real impact.' })).toBeVisible()

  expect((await page.goto('/fr'))?.status()).toBe(404)
})

test('locale switch preserves the equivalent location and preference', async ({ page }) => {
  await page.goto('/id#studio')
  await openMobileMenuIfNeeded(page)
  await page.getByRole('link', { name: 'en', exact: true }).first().click()
  await expect(page).toHaveURL(/\/en#studio$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(await page.evaluate(() => localStorage.getItem('padi-locale'))).toBe('en')
  expect((await page.context().cookies()).find(({ name }) => name === 'padi-locale')?.value).toBe('en')
})

test('theme supports light, dark and system-aware auto with persistence', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/id')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'auto')

  await openMobileMenuIfNeeded(page)
  await page.getByRole('button', { name: 'Terang', exact: true }).first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'light')

  await openMobileMenuIfNeeded(page)
  await page.getByRole('button', { name: 'Auto', exact: true }).first().click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('desktop header exposes semantic navigation and accessible controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/en')
  const navigation = page.getByRole('navigation', { name: 'Main navigation' }).first()
  await expect(navigation).toBeVisible()
  await expect(navigation.getByRole('link')).toHaveCount(6)
  await expect(page.getByRole('group', { name: 'Choose language' }).first()).toBeVisible()
  await expect(page.getByRole('group', { name: 'Choose theme' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeAttached()
})

test('mobile and tablet navigation opens without horizontal overflow', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
    await page.setViewportSize(viewport)
    await page.goto('/id')
    await page.getByText('Menu', { exact: true }).click()
    await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
})

test('reduced motion removes meaningful transition duration', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/id')
  const duration = await page.locator('body').evaluate((element) => getComputedStyle(element).transitionDuration)
  expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.00001)
})

test('theme boot remains warning-free across locale navigation', async ({ page }) => {
  const issues: string[] = []
  page.on('console', (message) => {
    const failedResource = message.text().startsWith('Failed to load resource:')
    if (message.type() === 'warning' || (message.type() === 'error' && !failedResource)) {
      issues.push(message.text())
    }
  })
  page.on('response', (response) => {
    if (response.status() >= 400 && new URL(response.url()).pathname !== '/favicon.ico') {
      issues.push(`${response.status()} ${response.url()}`)
    }
  })
  page.on('pageerror', (error) => issues.push(error.message))
  await page.addInitScript(() => localStorage.setItem('padi-theme', 'dark'))
  await page.goto('/id')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await openMobileMenuIfNeeded(page)
  await page.getByRole('link', { name: 'en', exact: true }).first().click()
  await expect(page).toHaveURL(/\/en$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(issues).toEqual([])
})
