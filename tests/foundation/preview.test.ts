import { describe, expect, it } from 'vitest'
import { mapArticleSummary } from '../../src/content/adapters/payload/insights-mapping'
import { mapArticles } from '../../src/content/adapters/payload/homepage-mapping'
import { articleShowable } from '../../src/domain/content/article'
import { previewLink, previewLocale, safePreviewPath } from '../../src/lib/preview-path'

const cover = { url: '/api/media/file/cover.webp', mimeType: 'image/webp', width: 1600, height: 1000, alt: { indonesia: 'Sampul', english: 'Cover' } }
const body = { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Isi' }] }] } }
const draft = { id: 4, title: 'Draf', slug: 'draf', excerpt: 'Ringkas', body, cover, reviewed: false }

describe('Draft preview (C04)', () => {
  it('opens only public pages of this site in one of its languages', () => {
    for (const ok of ['/id', '/en', '/id/work/kopi-senja', '/en/insights/colours', '/id/pricing', '/id#how-we-work', '/en/work?service=website-development']) expect(safePreviewPath(ok)).toBe(ok)
    for (const bad of [null, '', 'https://evil.example', '//evil.example', '/studio', '/api/users', '/fr', '/id//evil.example', '/id\\x', 'javascript:alert(1)', `/id/${'a'.repeat(400)}`]) expect(safePreviewPath(bad)).toBeNull()
    expect(previewLink('/id/work/a')).toBe('/studio/pratinjau?path=%2Fid%2Fwork%2Fa')
    expect(previewLocale('en')).toBe('en')
    expect(previewLocale(undefined)).toBe('id')
  })

  it('shows unreviewed drafts only in preview; visitors still need "reviewed"', () => {
    expect(articleShowable(draft)).toBe(false)
    expect(articleShowable(draft, { requireReviewed: false })).toBe(true)
    // Preview never skips the other requirements (title, slug, body, cover).
    expect(articleShowable({ ...draft, cover: undefined }, { requireReviewed: false })).toBe(false)
    expect(mapArticleSummary(draft, 'id')).toBeNull()
    expect(mapArticleSummary(draft, 'id', { requireReviewed: false })).toMatchObject({ slug: 'draf', demo: false })
    expect(mapArticles([draft], 'id')).toEqual([])
    expect(mapArticles([draft], 'id', { requireReviewed: false })).toHaveLength(1)
  })
})
