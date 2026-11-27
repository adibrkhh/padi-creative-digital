import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { absoluteUrl, isIndexingEnabled, JsonLd, siteOrigin } from '../../src/lib/seo'

describe('SEO helpers (Q02)', () => {
  it('uses APP_URL, the preview URL or localhost as the origin', () => {
    expect(siteOrigin({ APP_URL: 'https://padi.example/' })).toBe('https://padi.example')
    expect(siteOrigin({ VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: 'branch.vercel.app' })).toBe('https://branch.vercel.app')
    expect(siteOrigin({})).toBe('http://localhost:3000')
    expect(absoluteUrl('/id/work', { APP_URL: 'https://padi.example' })).toBe('https://padi.example/id/work')
  })

  it('allows indexing only on Production with the launch switch on', () => {
    expect(isIndexingEnabled({ VERCEL_ENV: 'production', SITE_INDEXING: '1' })).toBe(true)
    expect(isIndexingEnabled({ VERCEL_ENV: 'production' })).toBe(false)
    expect(isIndexingEnabled({ VERCEL_ENV: 'preview', SITE_INDEXING: '1' })).toBe(false)
    expect(isIndexingEnabled({})).toBe(false)
  })

  it('writes structured data that text cannot break out of', () => {
    const html = renderToStaticMarkup(JsonLd({ data: { name: '</script><script>alert(1)</script>' } }))
    expect(html).toContain('application/ld+json')
    expect(html).not.toContain('</script><script>')
    expect(html).toContain('\\u003c/script')
  })
})
