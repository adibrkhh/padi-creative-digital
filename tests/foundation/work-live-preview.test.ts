import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildWorkPreview, previewMediaIds, relationId } from '../../src/content/adapters/payload/work-preview'
import type { MediaDoc } from '../../src/content/adapters/payload/homepage-mapping'
import { Projects } from '../../src/collections/Projects'

// P07: the unsaved Karya form -> what the site shows, plus review notes.
const image = (id: number, alt = 'Sampul'): MediaDoc & { id: number } => ({ id, url: `/api/media/file/${id}.webp`, mimeType: 'image/webp', width: 1600, height: 1200, alt: { indonesia: alt } })
const media = new Map<string, MediaDoc>([['5', image(5)], ['6', image(6, '')], ['7', { ...image(7), mimeType: 'video/mp4', url: '/api/media/file/7.mp4' }]])
const form = (extra: Record<string, unknown> = {}) => ({ title: 'Kampanye Kopi', slug: 'kampanye-kopi', poster: 5, services: ['creative-branding'], summary: 'Ringkasan.', ...extra })
const none = { chosen: false }

describe('Work live preview (P07)', () => {
  it('reads ids from bare values and loaded documents', () => {
    expect(relationId(5)).toBe(5)
    expect(relationId({ id: '9' })).toBe('9')
    expect(relationId('')).toBeNull()
    expect(previewMediaIds(form({ video: 7, gallery: [{ media: 6 }, { media: { id: 5 } }, { media: null }] }))).toEqual([5, 7, 6])
  })

  it('draws the cards and page from the unsaved form, poster first and without repeats', () => {
    const result = buildWorkPreview(form({ featured: true, gallery: [{ media: 5 }, { media: 6, caption: 'Detail' }] }), media, none, 'id')
    expect(result.notes).toEqual([])
    expect(result.featured).toBe(true)
    expect(result.project).toMatchObject({ title: 'Kampanye Kopi', category: 'Desain Kreatif & Branding', poster: { src: '/api/media/file/5.webp' } })
    expect(result.project?.gallery.map((item) => item.src)).toEqual(['/api/media/file/5.webp', '/api/media/file/6.webp'])
  })

  it('lists what is missing, like a review box', () => {
    const empty = buildWorkPreview({ title: '' }, media, none, 'id')
    expect(empty.project).toBeNull()
    expect(empty.notes.filter((note) => note.level === 'error').map((note) => note.text)).toEqual([
      'Judul belum diisi.',
      'Unggah videonya, atau gambarnya bila karya ini foto/desain: karya belum bisa dipublikasikan.',
      'Pilih minimal satu Layanan: tampil sebagai label kartu dan filter di Portofolio.',
    ])
    expect(buildWorkPreview({ poster: 5, services: ['creative-branding'] }, media, none, 'en').notes[0]).toMatchObject({ level: 'tip', text: expect.stringMatching(/Judul English belum diisi: versi English situs memakai judul Indonesia/) })
    expect(buildWorkPreview(form({ poster: 99 }), media, none, 'id').notes[0].text).toMatch(/tidak ditemukan/)
    const tips = buildWorkPreview(form({ poster: 6, summary: '', template: 'case' }), media, { chosen: true }, 'id').notes
    expect(tips.every((note) => note.level === 'tip')).toBe(true)
    expect(tips.map((note) => note.text.split(':')[0])).toEqual(['Gambar belum punya teks alternatif (dibaca pembaca layar dan Google).', 'Ringkasan masih kosong', 'Tampilan Case Study dipilih, tetapi isian Studi kasus masih kosong.', 'Nama klien belum tampil'])
  })

  it('accepts a video without a picture (P08)', () => {
    const result = buildWorkPreview(form({ poster: null, video: 7, format: 'video' }), media, none, 'id')
    expect(result.notes).toEqual([])
    expect(result.project).toMatchObject({ format: 'video', poster: { src: '/api/media/file/7.mp4', fromVideo: true }, video: { src: '/api/media/file/7.mp4' } })
    expect(result.project?.gallery[0]).toMatchObject({ kind: 'video', poster: undefined })
  })

  it('shows the client only by the visitor rule', () => {
    expect(buildWorkPreview(form({ client: 3 }), media, { chosen: true, name: 'Kopi Senja' }, 'id').project?.client).toBe('Kopi Senja')
  })

  it('is wired to the Karya form and checks access on the server', () => {
    const live = Projects.admin?.livePreview
    expect(typeof live?.url).toBe('function')
    expect(live?.breakpoints?.map((item) => item.label)).toEqual(['Ponsel', 'Tablet', 'Desktop'])
    const route = readFileSync('src/app/(live-preview)/studio/pratinjau-langsung/karya/data/route.ts', 'utf8')
    expect(route).toContain("authorizeRequest(payload, request.headers, 'content.read')")
    const page = readFileSync('src/app/(live-preview)/studio/pratinjau-langsung/karya/page.tsx', 'utf8')
    expect(page).toContain("can(subject, 'content.read')")
    // Behind the CMS switch like the rest of the studio.
    expect(page).toContain('requireCmsEnabled()')
    expect(route).toContain('if (!isCmsEnabled()) return new NextResponse(null, { status: 404 })')
  })
})
