import { describe, expect, it } from 'vitest'
import { groupByFormat, isFullVideoUrl, workFormat } from '../../src/domain/content/work-format'

describe('work formats (Adi, 2026-11-30 preview)', () => {
  it('uses the chosen format, or Video with a preview video, otherwise Design', () => {
    expect(workFormat('photo', true)).toBe('photo')
    expect(workFormat(null, true)).toBe('video')
    expect(workFormat(undefined, false)).toBe('design')
    expect(workFormat('bogus', false)).toBe('design')
  })

  it('accepts only full https addresses as the full video', () => {
    for (const url of ['https://youtu.be/AbCdEfGhI_1', 'https://www.tiktok.com/@studio/video/1', 'https://www.instagram.com/reel/abc/']) expect(isFullVideoUrl(url), url).toBe(true)
    for (const url of ['http://youtu.be/x', 'javascript:alert(1)', 'youtube.com/watch?v=x', 'https://localhost/x', '', null]) expect(isFullVideoUrl(url), String(url)).toBe(false)
  })

  it('groups in the order Video, Photo, Design and leaves out empty groups', () => {
    const groups = groupByFormat([{ format: 'design' as const, key: 'a' }, { format: 'video' as const, key: 'b' }, { format: 'design' as const, key: 'c' }])
    expect(groups.map((group) => [group.format, group.projects.map((project) => project.key)])).toEqual([['video', ['b']], ['design', ['a', 'c']]])
  })
})

describe('Video-only works (P08)', () => {
  const video = { id: 9, url: '/api/media/file/klip.mp4', mimeType: 'video/mp4', width: null, height: null }
  const doc = { id: 4, title: 'Klip Kopi', slug: 'klip-kopi', video, services: ['content-social'] }

  it('uses the video as the cover when there is no picture', async () => {
    const { mapWorkCard, mapWorkDetail } = await import('../../src/content/adapters/payload/work-mapping')
    expect(mapWorkCard(doc, 'id')).toMatchObject({ format: 'video', poster: { src: '/api/media/file/klip.mp4', alt: 'Klip Kopi', width: 1080, height: 1920, fromVideo: true } })
    expect(mapWorkDetail(doc, 'id')?.gallery[0]).toMatchObject({ kind: 'video', src: '/api/media/file/klip.mp4', poster: undefined })
    // Neither a picture nor a video: nothing to show.
    expect(mapWorkCard({ ...doc, video: null }, 'id')).toBeNull()
  })

  it('feeds the homepage and hero without a picture', async () => {
    const { heroFromProjects, mapProjects } = await import('../../src/content/adapters/payload/homepage-mapping')
    const [card] = mapProjects([doc], 'id')
    expect(card.poster.fromVideo).toBe(true)
    expect(heroFromProjects([card])[0]).toMatchObject({ type: 'video', src: '/api/media/file/klip.mp4', poster: undefined })
  })

  it('asks for a picture only when there is no video', async () => {
    const { Projects } = await import('../../src/collections/Projects')
    const find = (fields: unknown[], name: string): Record<string, unknown> | undefined => {
      for (const field of fields as Array<Record<string, unknown>>) {
        if (field.name === name) return field
        const nested = find((field.fields as unknown[]) ?? [], name)
        if (nested) return nested
      }
    }
    const validate = find(Projects.fields, 'poster')?.validate as (value: unknown, options: { data: Record<string, unknown> }) => true | string
    expect(validate(null, { data: { video: 9 } })).toBe(true)
    expect(validate(5, { data: {} })).toBe(true)
    expect(validate(null, { data: {} })).toMatch(/Unggah gambarnya/)
  })
})
