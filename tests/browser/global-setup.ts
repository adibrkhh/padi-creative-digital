import { chromium, type FullConfig } from '@playwright/test'

// The development server compiles each route on its first request, and may
// reload open pages while it does. Tests that start on a cold server can then
// click before hydration or lose a navigation (seen in CI). Visit every route
// once, in a real browser so the client bundles compile too, before any test.
// Production builds need no warm-up.
const routes = ['/id', '/en', '/id/work', '/en/work/demo-project-01', '/id/pricing', '/en/insights', '/id/insights/demo-article-01', '/id/contact', '/en/privacy', '/id/terms', '/id/tidak-ada']

export default async function globalSetup(config: FullConfig) {
  if (process.env.PLAYWRIGHT_PRODUCTION === '1' || process.env.PLAYWRIGHT_BASE_URL) return
  const baseURL = config.projects[0]?.use.baseURL ?? 'http://127.0.0.1:3000'
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH })
  const page = await browser.newPage()
  // Twice: the second pass settles any reload triggered by the first.
  for (let pass = 0; pass < 2; pass += 1) {
    for (const route of routes) {
      await page.goto(baseURL + route, { waitUntil: 'networkidle', timeout: 120_000 }).catch(() => {})
    }
  }
  await browser.close()
}
