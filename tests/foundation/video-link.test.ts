import { describe, expect, it } from 'vitest'
import { clipLength, embedUrl, externalVideo, formatTimestamp, parseTimestamp, parseVideoUrl, watchUrl } from '../../src/domain/content/video-link'

describe('project video links', () => {
  it('reads every common YouTube and Vimeo address', () => {
    const id = 'AbCdEfGhI_1'
    for (const url of [`https://youtu.be/${id}`, `https://www.youtube.com/watch?v=${id}&t=10`, `https://m.youtube.com/watch?v=${id}`, `https://youtube.com/shorts/${id}`, `https://www.youtube.com/embed/${id}`, `https://www.youtube.com/live/${id}`]) {
      expect(parseVideoUrl(url), url).toEqual({ provider: 'youtube', id })
    }
    expect(parseVideoUrl('https://vimeo.com/123456789')).toEqual({ provider: 'vimeo', id: '123456789' })
    expect(parseVideoUrl('https://vimeo.com/channels/staffpicks/123456789')).toEqual({ provider: 'vimeo', id: '123456789' })
    expect(parseVideoUrl('https://player.vimeo.com/video/123456789')).toEqual({ provider: 'vimeo', id: '123456789' })
  })

  it('refuses other sites, plain http and malformed ids', () => {
    for (const url of ['http://youtu.be/AbCdEfGhI_1', 'https://youtu.be/short', 'https://www.instagram.com/p/abc/', 'https://evil.example/watch?v=AbCdEfGhI_1', 'not a url', '', null]) {
      expect(parseVideoUrl(url), String(url)).toBeNull()
    }
  })

  it('reads times as m:ss, h:mm:ss or seconds', () => {
    expect(parseTimestamp('0:30')).toBe(30)
    expect(parseTimestamp('1:02:03')).toBe(3723)
    expect(parseTimestamp('90')).toBe(90)
    expect(parseTimestamp('')).toBeUndefined()
    expect(parseTimestamp('1:75')).toBeNull()
    expect(parseTimestamp('abc')).toBeNull()
    expect(formatTimestamp(45)).toBe('0:45')
    expect(formatTimestamp(3723)).toBe('1:02:03')
  })

  it('builds a privacy-enhanced YouTube player with the cut, and a Vimeo player without tracking', () => {
    const youtube = externalVideo('https://youtu.be/AbCdEfGhI_1', '0:30', '0:45')!
    expect(embedUrl(youtube)).toBe('https://www.youtube-nocookie.com/embed/AbCdEfGhI_1?autoplay=1&rel=0&playsinline=1&start=30&end=45')
    expect(watchUrl(youtube)).toBe('https://www.youtube.com/watch?v=AbCdEfGhI_1')
    expect(clipLength(youtube)).toBe(15)
    const vimeo = externalVideo('https://vimeo.com/123456789', '1:00')!
    expect(embedUrl(vimeo)).toBe('https://player.vimeo.com/video/123456789?autoplay=1&dnt=1#t=60s')
  })

  it('drops an end that is not after the start', () => {
    expect(externalVideo('https://youtu.be/AbCdEfGhI_1', '0:45', '0:30')).toEqual({ provider: 'youtube', id: 'AbCdEfGhI_1', start: 45, end: undefined })
    expect(externalVideo('https://example.com/video')).toBeNull()
  })
})
