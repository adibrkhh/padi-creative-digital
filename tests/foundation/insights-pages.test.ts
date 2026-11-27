import { afterEach, describe, expect, it, vi } from 'vitest'
import { mapArticleSummary, mapRichText, safeHref } from '../../src/content/adapters/payload/insights-mapping'
import { staticInsightsContent } from '../../src/content/adapters/static/insights'

const text = (value: string, format = 0) => ({ type: 'text', text: value, format })
const cover = { url: 'https://preview.example.invalid/api/media/file/cover.webp', mimeType: 'image/webp', width: 1600, height: 1000, alt: { indonesia: 'Sampul', english: 'Cover' } }
const body = { root: { type: 'root', children: [{ type: 'paragraph', children: [text('Isi')] }] } }

describe('Insights pages (P03)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('allows only web, mail, phone and site links', () => {
    expect(safeHref('https://example.com/a')).toEqual({ href: 'https://example.com/a', external: true })
    expect(safeHref('/id/contact')).toEqual({ href: '/id/contact', external: false })
    expect(safeHref('mailto:halo@example.invalid')).toMatchObject({ external: false })
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('//evil.example')).toBeNull()
    expect(safeHref('data:text/html,hi')).toBeNull()
    expect(safeHref('')).toBeNull()
  })

  it('maps rich text into plain article blocks', () => {
    const blocks = mapRichText({
      root: {
        type: 'root',
        children: [
          { type: 'heading', tag: 'h3', children: [text('Sub')] },
          { type: 'paragraph', children: [text('Halo '), text('tebal', 1), text(' miring', 2), { type: 'linebreak' }, { type: 'link', fields: { linkType: 'custom', url: 'https://example.com' }, children: [text('tautan')] }, { type: 'link', fields: { linkType: 'custom', url: 'javascript:alert(1)' }, children: [text('aman')] }] },
          { type: 'paragraph', children: [text('   ')] },
          { type: 'list', listType: 'number', children: [{ type: 'listitem', children: [text('satu'), { type: 'list', listType: 'bullet', children: [{ type: 'listitem', children: [text('anak')] }] }] }] },
          { type: 'quote', children: [text('kutipan')] },
          { type: 'upload', value: cover },
          { type: 'upload', value: { url: '/api/media/file/doc.pdf', mimeType: 'application/pdf' } },
          { type: 'horizontalrule' },
          { type: 'link', fields: { linkType: 'internal', doc: { relationTo: 'articles', value: { slug: 'lain' } } }, children: [text('x')] },
          { type: 'unknown-node' },
        ],
      },
    }, 'id')
    expect(blocks.map((block) => block.kind)).toEqual(['heading', 'paragraph', 'list', 'quote', 'image', 'rule'])
    expect(blocks[0]).toEqual({ kind: 'heading', level: 3, content: [{ kind: 'text', text: 'Sub' }] })
    const paragraph = blocks[1] as Extract<(typeof blocks)[number], { kind: 'paragraph' }>
    expect(paragraph.content).toEqual([
      { kind: 'text', text: 'Halo ' },
      { kind: 'text', text: 'tebal', bold: true },
      { kind: 'text', text: ' miring', italic: true },
      { kind: 'break' },
      { kind: 'text', text: 'tautan', href: 'https://example.com/', external: true },
      { kind: 'text', text: 'aman' },
    ])
    expect(blocks[2]).toEqual({ kind: 'list', ordered: true, items: [[{ kind: 'text', text: 'satu' }], [{ kind: 'text', text: 'anak' }]] })
    expect(blocks[4]).toEqual({ kind: 'image', src: '/api/media/file/cover.webp', alt: 'Sampul', width: 1600, height: 1000 })
    expect(mapRichText(null, 'id')).toEqual([])
  })

  it('links internal article links to this language', () => {
    const [block] = mapRichText({ root: { children: [{ type: 'paragraph', children: [{ type: 'link', fields: { linkType: 'internal', doc: { relationTo: 'articles', value: { slug: 'warna' } } }, children: [text('baca')] }] }] } }, 'en')
    expect(block).toEqual({ kind: 'paragraph', content: [{ kind: 'text', text: 'baca', href: '/en/insights/warna', external: false }] })
  })

  it('lists only reviewed, complete language versions, with category, author and date', () => {
    const doc = { id: 7, title: 'Judul', slug: 'judul', excerpt: 'Ringkas', body, cover, reviewed: true, category: { slug: 'branding', name: 'Branding' }, author: 'Adi', publishedAt: '2026-11-26T10:00:00.000Z' }
    expect(mapArticleSummary(doc, 'id')).toMatchObject({ key: '7', slug: 'judul', category: 'Branding', categorySlug: 'branding', author: 'Adi', publishedAt: '2026-11-26T10:00:00.000Z', demo: false })
    expect(mapArticleSummary({ ...doc, reviewed: false }, 'id')).toBeNull()
    expect(mapArticleSummary({ ...doc, author: '  ' }, 'id')?.author).toBeUndefined()
  })

  it('serves DEMO articles in development only, with categories, paging and a labelled body', async () => {
    vi.stubEnv('APP_ENV', 'development')
    vi.stubEnv('VERCEL_ENV', 'preview')
    const listing = await staticInsightsContent.listArticles('id', {})
    expect(listing.articles).toHaveLength(4)
    expect(listing.categories).toHaveLength(4)
    expect(listing.articles.every((article) => article.demo && !article.author && !article.publishedAt)).toBe(true)
    const filtered = await staticInsightsContent.listArticles('id', { category: listing.categories[1].slug })
    expect(filtered.articles).toHaveLength(1)
    const found = await staticInsightsContent.getArticle('en', 'demo-article-02')
    expect(found.kind).toBe('found')
    if (found.kind === 'found') expect(JSON.stringify(found.article.body)).toContain('DEMO')
    expect((await staticInsightsContent.getArticle('id', 'tidak-ada')).kind).toBe('missing')

    vi.stubEnv('APP_ENV', 'production')
    expect((await staticInsightsContent.listArticles('id', {})).articles).toEqual([])
    expect((await staticInsightsContent.getArticle('id', 'demo-article-01')).kind).toBe('missing')
  })
})
