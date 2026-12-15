import { afterEach, describe, expect, it, vi } from 'vitest'
import { mapWorkCard, mapWorkDetail } from '../../src/content/adapters/payload/work-mapping'
import { staticWorkContent } from '../../src/content/adapters/static/work'
import { translatableFields } from '../../src/components/content-panel/translate-fields'

const image = (name: string) => ({ url: `https://preview.example.invalid/api/media/file/${name}`, mimeType: 'image/webp', width: 1600, height: 1200, alt: { indonesia: `Alt ${name}`, english: `Alt EN ${name}` } })
const project = (extra: Record<string, unknown> = {}) => ({ id: 3, title: 'Identitas Kopi', slug: 'identitas-kopi', category: 'Branding', year: '2026', poster: image('poster.webp'), services: ['creative-branding', 'bogus'], ...extra })

describe('Work pages (P01)', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('maps a project card and keeps only known services', () => {
    expect(mapWorkCard(project(), 'id')).toMatchObject({ key: '3', slug: 'identitas-kopi', title: 'Identitas Kopi', year: '2026', services: ['creative-branding'], poster: { src: '/api/media/file/poster.webp', alt: 'Alt poster.webp' }, demo: false })
    expect(mapWorkCard(project(), 'id')).toMatchObject({ format: 'design', fullVideoUrl: undefined })
    expect(mapWorkCard(project({ format: 'photo', fullVideoUrl: ' https://www.instagram.com/reel/abc/ ' }), 'id')).toMatchObject({ format: 'photo', fullVideoUrl: 'https://www.instagram.com/reel/abc/' })
    expect(mapWorkCard(project({ format: 'bogus', fullVideoUrl: 'javascript:alert(1)' }), 'id')).toMatchObject({ format: 'design', fullVideoUrl: undefined })
    // No title at all: left out (on /en the adapter already filled in the Indonesian title).
    expect(mapWorkCard(project({ title: '' }), 'en')).toBeNull()
    expect(mapWorkCard(project({ poster: null }), 'id')).toBeNull()
  })

  it('maps Case Study sections only for the Case Study template, and only filled ones', () => {
    const caseStudy = { challenge: 'Tantangan', approach: '  ', solution: 'Kerja', outcome: null }
    expect(mapWorkDetail(project({ template: 'case', caseStudy }), 'id')?.caseStudy).toEqual([{ key: 'challenge', text: 'Tantangan' }, { key: 'solution', text: 'Kerja' }])
    expect(mapWorkDetail(project({ template: 'visual', caseStudy }), 'id')?.caseStudy).toEqual([])
  })

  it('shows the client name only when the client was populated (approved and published)', () => {
    expect(mapWorkDetail(project({ client: { name: 'Kopi Senja' } }), 'id')?.client).toBe('Kopi Senja')
    // Visitor access returns only the id for a client without approval.
    expect(mapWorkDetail(project({ client: 12 }), 'id')?.client).toBeUndefined()
  })

  it('opens with the poster, then the gallery without repeating the poster (S01)', () => {
    const detail = mapWorkDetail(project({
      poster: { ...image('poster.webp'), id: 7 },
      gallery: [
        { media: { ...image('poster.webp'), id: 7 } },
        { media: image('one.webp'), caption: 'Satu' },
        { media: { url: '/api/media/file/clip.mp4', mimeType: 'video/mp4', width: 1920, height: 1080 } },
        { media: { url: '/api/media/file/doc.pdf', mimeType: 'application/pdf' } },
        { media: null },
      ],
    }), 'en', { slug: 'next', title: 'Next' })!
    expect(detail.gallery).toEqual([
      { kind: 'image', src: '/api/media/file/poster.webp', alt: 'Alt EN poster.webp', width: 1600, height: 1200 },
      { kind: 'image', src: '/api/media/file/one.webp', alt: 'Alt EN one.webp', width: 1600, height: 1200, caption: 'Satu' },
      { kind: 'video', src: '/api/media/file/clip.mp4', type: 'video/mp4', width: 1920, height: 1080, caption: undefined },
    ])
    expect(detail.next).toEqual({ slug: 'next', title: 'Next' })
    expect(mapWorkDetail(project(), 'id')?.gallery).toEqual([{ kind: 'image', src: '/api/media/file/poster.webp', alt: 'Alt poster.webp', width: 1600, height: 1200 }])
    // Card label: the editor's text, else the first service (S01).
    expect(mapWorkCard(project({ category: '' }), 'en')?.category).toBe('Creative Design & Branding')
    expect(mapWorkCard(project({ category: '', services: [] }), 'id')?.category).toBe('')
  })

  it('serves DEMO projects outside Production only, alternating both templates', async () => {
    vi.stubEnv('APP_ENV', 'development')
    vi.stubEnv('VERCEL_ENV', 'preview')
    const list = await staticWorkContent.listProjects('id')
    expect(list).toHaveLength(6)
    expect(list.every((card) => card.demo && card.services.length === 1 && !card.year)).toBe(true)
    const first = await staticWorkContent.getProject('id', 'demo-project-01')
    const second = await staticWorkContent.getProject('id', 'demo-project-02')
    expect(first.kind === 'found' && first.project.template).toBe('visual')
    expect(second.kind === 'found' && second.project.template).toBe('case')
    if (second.kind === 'found') {
      expect(second.project.caseStudy.every((section) => section.text.startsWith('DEMO'))).toBe(true)
      expect(second.project.caseStudy.some((section) => section.key === 'outcome')).toBe(false)
      expect(second.project.client).toBeUndefined()
    }
    vi.stubEnv('APP_ENV', 'production')
    expect(await staticWorkContent.listProjects('id')).toEqual([])
    expect((await staticWorkContent.getProject('id', 'demo-project-01')).kind).toBe('missing')
  })

  it('lets the translation assist fill case-study and SEO fields', () => {
    expect(translatableFields.projects).toEqual(expect.arrayContaining(['caseStudy.challenge', 'caseStudy.outcome', 'seo.title']))
  })

  it('shows the same projects on /en, with Indonesian text where English is empty (Adi, 2026-12-12)', async () => {
    const { readFileSync } = await import('node:fs')
    for (const file of ['src/content/adapters/payload/work.ts', 'src/content/adapters/payload/homepage.ts']) {
      const source = readFileSync(file, 'utf8')
      const projectQueries = source.split("collection: 'projects'").slice(1).map((rest) => rest.slice(0, 200))
      expect(projectQueries.length).toBeGreaterThan(0)
      for (const query of projectQueries) expect(query).toContain("fallbackLocale: 'id'")
    }
  })
})
