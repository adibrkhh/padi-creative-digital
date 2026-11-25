import { expect, test } from '@playwright/test'

test('localized frontend renders without CMS credentials and stays non-indexable', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow')
  await expect(page).toHaveURL(/\/id$/)
  await expect(page.getByRole('heading', { name: 'Ide kreatif. Dampak nyata.' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('unimplemented CMS API refuses reads and writes without reflecting input', async ({ request }) => {
  for (const route of ['/api/users', '/api/media']) {
    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
      const response = await request.fetch(route, { method })
      expect(response.status()).toBe(503)
      expect(await response.json()).toEqual({ error: 'CMS_NOT_AVAILABLE' })
      expect(response.headers()['cache-control']).toBe('no-store')
    }
  }
})

test('disabled admin returns 404 without bootstrapping Payload', async ({ request }) => {
  for (const route of ['/admin', '/admin/login', '/admin/create-first-user', '/admin/collections/media']) {
    const response = await request.get(route)
    expect(response.status()).toBe(404)
  }
})

test('studio workspace does not exist without the activation switch (A01)', async ({ request }) => {
  for (const route of ['/studio', '/studio/login', '/studio/akses']) {
    const response = await request.get(route)
    expect(response.status()).toBe(404)
  }
})
