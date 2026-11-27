import { describe, expect, it } from 'vitest'
import { targetPath } from '../../src/lib/i18n/locales'
import { skipImageOptimization } from '../../src/lib/media-src'

describe('Finalization fixes (Z01)', () => {
  it('serves CMS media and SVG without the image optimizer (it rejects the 302 to R2)', () => {
    expect(skipImageOptimization('/api/media/file/cover.webp')).toBe(true)
    expect(skipImageOptimization('/brand/logo.svg')).toBe(true)
    expect(skipImageOptimization('/demo/project-01.webp')).toBe(false)
  })

  it('switches language to the existing version of a page, or to its section list', () => {
    const both = [
      { hreflang: 'id', href: 'https://padi.example/id/insights/memilih-warna' },
      { hreflang: 'en', href: 'https://padi.example/en/insights/choosing-colours' },
    ]
    expect(targetPath('/id/insights/memilih-warna', 'en', both)).toBe('/en/insights/choosing-colours')
    // Only the Indonesian version exists: English visitors land on the list.
    expect(targetPath('/id/work/kopi-senja', 'en', [{ hreflang: 'id', href: 'https://padi.example/id/work/kopi-senja' }])).toBe('/en/work')
    // Top-level pages and pages without hreflang keep their path.
    expect(targetPath('/id/contact', 'en', [{ hreflang: 'id', href: '/id/contact' }])).toBe('/en/contact')
    expect(targetPath('/id/tidak-ada', 'en', [])).toBe('/en/tidak-ada')
  })
})
