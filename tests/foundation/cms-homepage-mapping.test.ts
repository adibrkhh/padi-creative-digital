import { describe, expect, it } from 'vitest'
import { altText, heroFromProjects, mapHero, mapProjects, mediaPath } from '../../src/content/adapters/payload/homepage-mapping'
import type { HeroSectionContent } from '../../src/content/contracts/homepage'

const labels: HeroSectionContent = {
  kicker: 'Studio', heading: 'Static', descriptor: 'Static descriptor',
  primaryCta: { label: 'Karya', path: '/work' }, secondaryCta: { label: 'Kontak', path: '/contact' },
  media: [], galleryLabel: 'Galeri', previousLabel: 'Sebelumnya', nextLabel: 'Berikutnya', slideLabel: '{current}/{total}',
}
const image = (name: string, extra: Record<string, unknown> = {}) => ({ url: `https://preview.example.invalid/api/media/file/${name}`, mimeType: 'image/webp', width: 1600, height: 2000, alt: { indonesia: `Alt ${name}`, english: `Alt EN ${name}` }, ...extra })

describe('CMS homepage mapping (C01)', () => {
  it('uses the Indonesian alternative text where the English one is empty (S01)', () => {
    expect(altText({ alt: { indonesia: 'Kemasan kopi', english: '' } } as never, 'en')).toBe('Kemasan kopi')
    expect(altText({ alt: { indonesia: 'Kemasan kopi', english: null } } as never, 'en')).toBe('Kemasan kopi')
    expect(altText({ alt: { indonesia: 'Kemasan kopi', english: 'Coffee pack' } } as never, 'en')).toBe('Coffee pack')
    expect(altText({ alt: { indonesia: 'Kemasan kopi', english: 'Coffee pack' } } as never, 'id')).toBe('Kemasan kopi')
  })

  it('fills an empty hero gallery from the first three featured projects (S01)', () => {
    const projects = mapProjects([1, 2, 3, 4].map((id) => ({ id, title: `Karya ${id}`, slug: `karya-${id}`, poster: image(`p${id}.webp`), video: id === 2 ? { url: '/api/media/file/clip.mp4', mimeType: 'video/mp4' } : null })), 'id')
    const media = heroFromProjects(projects)
    expect(media.map((item) => [item.key, item.type, item.src])).toEqual([
      ['project-1', 'image', '/api/media/file/p1.webp'],
      ['project-2', 'video', '/api/media/file/clip.mp4'],
      ['project-3', 'image', '/api/media/file/p3.webp'],
    ])
    expect(media[1].poster).toBe('/api/media/file/p2.webp')
    expect(media[0].alt).toBe('Alt p1.webp')
  })

  it('serves media through site-relative Payload file paths', () => {
    expect(mediaPath(image('hero.webp'))).toBe('/api/media/file/hero.webp')
    expect(mediaPath({ url: null })).toBeNull()
  })

  it('maps the published hero, keeps UI labels and falls back when the heading is empty', () => {
    const hero = mapHero({
      heading: 'Ide kreatif dari CMS', kicker: '', descriptor: 'Dari CMS',
      primaryCta: { label: 'Lihat karya', path: '/work' }, secondaryCta: null,
      media: [
        { id: 'a', file: image('one.webp') },
        { id: 'b', file: image('clip.mp4', { mimeType: 'video/mp4' }), poster: image('poster.webp') },
        { id: 'c', file: null },
        { id: 'd', file: image('two.webp') },
        { id: 'e', file: image('three.webp') },
      ],
    }, 'en', labels)!
    expect(hero.heading).toBe('Ide kreatif dari CMS')
    expect(hero.kicker).toBe('Studio')
    expect(hero.secondaryCta).toEqual(labels.secondaryCta)
    expect(hero.galleryLabel).toBe('Galeri')
    expect(hero.media.map((item) => [item.type, item.src, item.alt, item.demo])).toEqual([
      ['image', '/api/media/file/one.webp', 'Alt EN one.webp', false],
      ['video', '/api/media/file/clip.mp4', 'Alt EN clip.mp4', false],
      ['image', '/api/media/file/two.webp', 'Alt EN two.webp', false],
    ])
    expect(hero.media[1].poster).toBe('/api/media/file/poster.webp')
    expect(mapHero({ heading: ' ' }, 'id', labels)).toBeNull()
    // English not written yet: approved English copy, never the other language.
    const english = mapHero({ heading: '', kicker: null, descriptor: '', media: [] }, 'en', labels)
    expect(english).toBeNull()
    const partial = mapHero({ heading: 'Custom heading', descriptor: '' }, 'en', labels)
    expect(partial?.heading).toBe('Custom heading')
    expect(partial?.descriptor).toBe(labels.descriptor)
    expect(mapHero(null, 'id', labels)).toBeNull()
  })

  it('maps up to six projects and skips ones without a poster', () => {
    const docs = Array.from({ length: 8 }, (_, index) => ({ id: index + 1, slug: `karya-${index + 1}`, title: `Karya ${index + 1}`, category: 'Branding', year: '2026', poster: image(`p${index}.webp`) }))
    docs.splice(1, 0, { id: 99, slug: 'tanpa-poster', title: 'Tanpa poster', category: 'Web', year: '', poster: null as never })
    const cards = mapProjects(docs, 'id')
    expect(cards).toHaveLength(6)
    expect(cards.map((card) => card.slug)).not.toContain('tanpa-poster')
    expect(cards[0]).toMatchObject({ key: '1', title: 'Karya 1', year: '2026', demo: false, poster: { src: '/api/media/file/p0.webp', alt: 'Alt p0.webp' } })
  })
})
