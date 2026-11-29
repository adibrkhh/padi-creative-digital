import { describe, expect, it } from 'vitest'
import nextConfig, { scopeClientHints } from '../../next.config'

// Lighthouse 2026-11-29: Payload's Critical-CH header on every page made
// Chrome repeat the first request of each visit. It is kept for the content
// panel only.
describe('client hints', () => {
  it('scopes the Critical-CH entry to the content panel', () => {
    const entries = [
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }] },
      { source: '/:path*', headers: [{ key: 'Accept-CH', value: 'Sec-CH-Prefers-Color-Scheme' }, { key: 'Critical-CH', value: 'Sec-CH-Prefers-Color-Scheme' }] },
    ]
    expect(scopeClientHints(entries).map((entry) => entry.source)).toEqual(['/:path*', '/studio/konten/:path*'])
  })

  it('sends no Critical-CH header on public pages in the real configuration', async () => {
    const headers = await nextConfig.headers!()
    const publicEntries = headers.filter((entry) => entry.source === '/:path*')
    expect(publicEntries.length).toBeGreaterThan(0)
    for (const entry of publicEntries) expect(entry.headers.map((header) => header.key)).not.toContain('Critical-CH')
    expect(headers.some((entry) => entry.source === '/studio/konten/:path*' && entry.headers.some((header) => header.key === 'Critical-CH'))).toBe(true)
  })
})
