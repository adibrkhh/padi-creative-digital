import { expect, test } from '@playwright/test'

async function openMobileMenuIfNeeded(page: import('@playwright/test').Page) {
  if ((page.viewportSize()?.width ?? 0) < 1152) await page.getByText('Menu', { exact: true }).click()
}

// A click that lands before React hydrates the switcher is dropped by the
// browser, so retry the click until the preference is applied. The assertion
// itself is unchanged.
async function chooseTheme(page: import('@playwright/test').Page, label: string, preference: string) {
  await expect(async () => {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('html')).toHaveAttribute('data-theme-preference', preference, { timeout: 1000 })
  }).toPass({ timeout: 10_000 })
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
  await chooseTheme(page, 'Terang', 'light')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'light')

  await openMobileMenuIfNeeded(page)
  await chooseTheme(page, 'Otomatis', 'auto')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('theme switch is an accessible compact icon control', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/id')
  await openMobileMenuIfNeeded(page)
  const group = page.getByRole('group', { name: 'Pilih tema' }).first()
  const buttons = group.getByRole('button')
  await expect(buttons).toHaveCount(3)
  await expect(buttons.nth(0)).toHaveAccessibleName('Terang')
  await expect(buttons.nth(1)).toHaveAccessibleName('Otomatis')
  await expect(buttons.nth(2)).toHaveAccessibleName('Gelap')

  for (const button of await buttons.all()) {
    const box = await button.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(30)
    expect(box?.height).toBeGreaterThanOrEqual(30)
  }

  await buttons.nth(1).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.keyboard.press('End')
  await expect(buttons.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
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

test('desktop header groups navigation and compact controls on the right', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en')

  const brand = page.getByRole('banner').getByRole('link', { name: 'PAdi Creative Digital — Home' })
  const navigation = page.getByRole('navigation', { name: 'Main navigation' }).first()
  const locale = page.getByRole('group', { name: 'Choose language' }).first()
  const theme = page.getByRole('group', { name: 'Choose theme' }).first()
  const [brandBox, navigationBox, localeBox, themeBox] = await Promise.all([
    brand.boundingBox(),
    navigation.boundingBox(),
    locale.boundingBox(),
    theme.boundingBox(),
  ])

  expect(brandBox).not.toBeNull()
  expect(navigationBox).not.toBeNull()
  expect(localeBox).not.toBeNull()
  expect(themeBox).not.toBeNull()
  expect(navigationBox!.x - (brandBox!.x + brandBox!.width)).toBeGreaterThanOrEqual(240)
  expect(navigationBox!.x).toBeGreaterThan(1440 * 0.4)
  expect(Math.abs(localeBox!.height - themeBox!.height)).toBeLessThanOrEqual(1)
  expect(localeBox!.height).toBeLessThanOrEqual(38)
  expect(themeBox!.width).toBeLessThanOrEqual(100)
  expect(themeBox!.x + themeBox!.width).toBeLessThanOrEqual(1440)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

// One prominent contact CTA at every breakpoint (PRD 02): in the header on
// desktop; on phones and tablets a floating button once the visitor scrolls
// past the hero (Adi, 2026-11-26), so the top bar stays clean.
test('exactly one prominent contact CTA at every breakpoint', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1152, 800], [820, 1180], [390, 844]]) {
    await page.setViewportSize({ width, height })
    for (const [locale, label] of [['id', 'Hubungi Kami'], ['en', 'Contact']] as const) {
      await page.goto(`/${locale}`)
      const headerCta = page.locator('.header-cta:visible')
      const floating = page.locator('.contact-fab:visible')
      if (width >= 1152) {
        await expect(headerCta).toHaveCount(1)
        await expect(floating).toHaveCount(0)
        await expect(headerCta).toHaveAccessibleName(label)
        await expect(headerCta).toHaveAttribute('href', `/${locale}/contact`)
        continue
      }
      await expect(headerCta).toHaveCount(0)
      await expect(floating).toHaveCount(0)
      await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 2, behavior: 'instant' }))
      await expect(floating).toHaveCount(1)
      await expect(floating).toHaveAccessibleName(label)
      await expect(floating).toHaveAttribute('href', `/${locale}/contact`)
    }
  }
})

test('mobile menu closes on a tap outside, on Escape and after choosing a link', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 1152, 'The desktop header has no menu button.')
  await page.goto('/id')
  const menu = page.locator('.mobile-menu')
  await page.getByText('Menu', { exact: true }).click()
  await expect(page.getByText('Tutup', { exact: true })).toBeVisible()
  await expect.poll(() => menu.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(true)
  const viewport = page.viewportSize()!
  await page.mouse.click(viewport.width / 2, viewport.height - 40)
  await expect.poll(() => menu.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(false)
  await page.getByText('Menu', { exact: true }).click()
  await page.keyboard.press('Escape')
  await expect.poll(() => menu.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(false)
  await page.getByText('Menu', { exact: true }).click()
  await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Layanan' }).click()
  await expect.poll(() => menu.evaluate((element) => (element as HTMLDetailsElement).open)).toBe(false)
})

test('desktop header text and controls share one optical center line', async ({ page }) => {
  for (const width of [1440, 1152]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/en')
    const centers = await page.evaluate(() => {
      const textCenter = (element: Element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        const box = range.getBoundingClientRect()
        return box.top + box.height / 2
      }
      const boxCenter = (element: Element) => {
        const box = element.getBoundingClientRect()
        return box.top + box.height / 2
      }
      const navigation = document.querySelector('.desktop-navigation')!
      return {
        links: [...navigation.querySelectorAll('li > a:not(.header-cta)')].map(textCenter),
        cta: textCenter(navigation.querySelector('.header-cta-label')!),
        controls: [...document.querySelectorAll('.header-controls .control-group')].map(boxCenter),
      }
    })
    const reference = centers.controls[0]
    for (const center of [...centers.links, centers.cta, ...centers.controls]) {
      expect(Math.abs(center - reference)).toBeLessThanOrEqual(1)
    }
  }
})

test('mobile and tablet navigation opens without horizontal overflow', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 1024, height: 768 }]) {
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

test('pages that are not built yet show the branded 404 in the visitor language', async ({ page }) => {
  for (const [path, heading, home] of [['/id/portfolio-lama', 'Halaman ini belum tersedia.', 'Kembali ke beranda'], ['/en/work/anything', 'This page is not available yet.', 'Back to home']] as const) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(page.getByRole('link', { name: home })).toHaveAttribute('href', path.slice(0, 3))
    await expect(page.locator('.site-header')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
})

test('the saved theme applies before any Next.js script runs (no light flash)', async ({ page }) => {
  // Block the framework scripts: the inline boot script in <head> must still
  // set the saved theme on the very first paint.
  await page.route('**/_next/static/**/*.js', (route) => route.abort())
  await page.addInitScript(() => localStorage.setItem('padi-theme', 'dark'))
  await page.goto('/en', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'dark')
})
