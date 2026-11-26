import { describe, expect, it } from 'vitest'
import { articleReadyToPublish, articleShowable, replaceRichTextTexts, richTextNodes, richTextPlain } from '../../src/domain/content/article'
import { mapArticles } from '../../src/content/adapters/payload/homepage-mapping'
import { translatableFields, richTextFields } from '../../src/components/content-panel/translate-fields'

const body = {
  root: {
    type: 'root',
    children: [
      { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Mengapa warna penting' }] },
      { type: 'paragraph', children: [{ type: 'text', text: 'Warna ' }, { type: 'text', text: 'membangun', format: 1 }, { type: 'text', text: ' ingatan.' }] },
      { type: 'list', listType: 'bullet', children: [{ type: 'listitem', children: [{ type: 'text', text: 'Kontras' }] }] },
    ],
  },
}
const cover = { url: 'https://preview.example.invalid/api/media/file/cover.webp', mimeType: 'image/webp', width: 1600, height: 1000, alt: { indonesia: 'Sampul', english: 'Cover' } }
const ready = { title: 'Judul', excerpt: 'Ringkas.', body, cover: 1, category: 2, slug: 'judul', reviewed: true }

describe('Articles (C03b)', () => {
  it('reads and rebuilds rich text without touching its structure', () => {
    expect(richTextNodes(body).map((node) => node.text)).toEqual(['Mengapa warna penting', 'Warna ', 'membangun', ' ingatan.', 'Kontras'])
    expect(richTextPlain(body)).toBe('Mengapa warna penting Warna membangun ingatan. Kontras')
    expect(richTextPlain(null)).toBe('')
    const english = replaceRichTextTexts(body, ['Why colour matters', 'Colour ', 'builds', ' memory.', 'Contrast'])
    expect(richTextPlain(english)).toBe('Why colour matters Colour builds memory. Contrast')
    // Headings, bold formatting and the list stay as they were; the source is unchanged.
    expect(english.root.children[0]).toMatchObject({ type: 'heading', tag: 'h2' })
    expect(english.root.children[1].children[1]).toMatchObject({ text: 'builds', format: 1 })
    expect(richTextPlain(body)).toContain('Warna')
  })

  it('blocks publishing until the Indonesian version is complete and reviewed', () => {
    expect(articleReadyToPublish(ready)).toEqual([])
    const problems = articleReadyToPublish({ ...ready, body: { root: { children: [] } }, reviewed: false, cover: null })
    expect(problems.map((problem) => problem.path)).toEqual(['body', 'cover', 'reviewed'])
    expect(articleReadyToPublish({}).map((problem) => problem.path)).toEqual(['title', 'excerpt', 'body', 'cover', 'category', 'reviewed'])
  })

  it('shows a language version only when it is filled and reviewed', () => {
    expect(articleShowable(ready)).toBe(true)
    expect(articleShowable({ ...ready, reviewed: false })).toBe(false)
    expect(articleShowable({ ...ready, title: '' })).toBe(false)
    expect(articleShowable({ ...ready, slug: null })).toBe(false)
    expect(articleShowable({ ...ready, body: { root: { children: [] } } })).toBe(false)
  })

  it('maps up to four reviewed articles for the homepage, in panel order', () => {
    const doc = (id: number, extra: Record<string, unknown> = {}) => ({ id, ...ready, title: `Artikel ${id}`, slug: `artikel-${id}`, cover, category: { name: 'Branding' }, ...extra })
    const teasers = mapArticles([doc(1), doc(2, { reviewed: false }), doc(3, { cover: null }), doc(4), doc(5), doc(6), doc(7)], 'en')
    expect(teasers.map((teaser) => teaser.key)).toEqual(['1', '4', '5', '6'])
    expect(teasers[0]).toMatchObject({ slug: 'artikel-1', title: 'Artikel 1', category: 'Branding', demo: false, cover: { src: '/api/media/file/cover.webp', alt: 'Cover', width: 1600, height: 1000 } })
  })

  it('lets the translation assist fill the article body as rich text', () => {
    expect(translatableFields.articles).toContain('body')
    expect(richTextFields).toContain('body')
  })
})
