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
