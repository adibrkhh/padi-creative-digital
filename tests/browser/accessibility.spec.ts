import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Q01 (PRD 17/18): automated WCAG 2.1 A/AA checks (axe-core) on every public
// page type, in both languages, in light and dark themes, on each device
// project. Automated checks catch about a third of issues; keyboard and
// screen-reader reviews stay manual.
const pages = ['/id', '/en', '/id/work', '/en/work/demo-project-01', '/id/work/demo-project-02', '/id/pricing', '/en/pricing', '/id/insights', '/en/insights/demo-article-01', '/id/contact', '/en/contact', '/id/privacy', '/en/terms', '/id/tidak-ada']

for (const theme of ['light', 'dark'] as const) {
  test(`public pages meet WCAG 2.1 AA (automated, ${theme} theme)`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    const problems: string[] = []
    for (const path of pages) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      for (const violation of violations) {
        for (const node of violation.nodes) problems.push(`${path}: ${violation.id} (${violation.impact}) ${node.target.join(' ')}`)
      }
    }
    expect(problems).toEqual([])
  })
}

test('the hero carousel is reachable by keyboard only where it scrolls', async ({ page }) => {
  await page.goto('/id')
  await page.waitForLoadState('networkidle')
  const track = page.locator('.hero-track')
  const scrolls = await track.evaluate((element) => element.scrollWidth > element.clientWidth + 1)
  await expect(track).toHaveAttribute('tabindex', scrolls ? '0' : '-1')
})
