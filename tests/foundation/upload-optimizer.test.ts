import { describe, expect, it } from 'vitest'
import { COMPRESS_FROM_BYTES, MAX_ORIGINAL_IMAGE_BYTES, MAX_UPLOAD_BYTES, fitWithin, formatBytes, planUpload, webpName } from '../../src/components/content-panel/upload-optimizer'

describe('M01 upload optimizer', () => {
  it('shrinks large photos, keeps small ones and refuses huge originals', () => {
    expect(planUpload({ type: 'image/jpeg', size: 8 * 1024 * 1024 })).toEqual({ action: 'compress' })
    expect(planUpload({ type: 'image/png', size: COMPRESS_FROM_BYTES - 1 })).toEqual({ action: 'keep' })
    expect(planUpload({ type: 'image/webp', size: MAX_ORIGINAL_IMAGE_BYTES + 1 }).action).toBe('reject')
  })

  it('keeps SVG and small videos as they are and refuses files over the upload limit', () => {
    expect(planUpload({ type: 'image/svg+xml', size: 50_000 })).toEqual({ action: 'keep' })
    expect(planUpload({ type: 'video/mp4', size: MAX_UPLOAD_BYTES - 1 })).toEqual({ action: 'keep' })
    const video = planUpload({ type: 'video/mp4', size: 20 * 1024 * 1024 })
    expect(video.action).toBe('reject')
    expect(video.action === 'reject' && video.reason).toMatch(/^Video terlalu besar \(20,0 MB\)/)
  })

  it('fits the long side within 2560 px without enlarging', () => {
    expect(fitWithin(6000, 4000)).toEqual({ width: 2560, height: 1707 })
    expect(fitWithin(3000, 4500)).toEqual({ width: 1707, height: 2560 })
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
  })

  it('names and sizes results for editors', () => {
    expect(webpName('Foto Produk.JPG')).toBe('Foto Produk.webp')
    expect(formatBytes(8_600_000)).toBe('8,2 MB')
    expect(formatBytes(640_000)).toBe('625 KB')
  })
})
