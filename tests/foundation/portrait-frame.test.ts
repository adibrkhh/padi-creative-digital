import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { portraitFrame, subjectFromTrim } from '../../src/domain/content/portrait-frame'
import { trimUploadedImage } from '../../src/collections/Media'

// A grey studio backdrop with a darker "person" rectangle.
async function photo(width: number, height: number, person: { left: number; top: number; width: number; height: number }) {
  const body = await sharp({ create: { width: person.width, height: person.height, channels: 3, background: { r: 40, g: 40, b: 40 } } }).png().toBuffer()
  return sharp({ create: { width, height, channels: 3, background: { r: 200, g: 200, b: 200 } } }).composite([{ input: body, left: person.left, top: person.top }]).jpeg().toBuffer()
}

async function upload(data: Buffer, extra: Record<string, unknown> = {}) {
  const fields: Record<string, unknown> = { ...extra }
  const file = { data, mimetype: 'image/jpeg', size: data.length, name: 'p.jpg' }
  await trimUploadedImage({ args: { data: fields, req: { file } }, operation: 'create' } as never)
  return { fields, file }
}

describe('portrait framing (C06d)', () => {
  it('finds the person on a plain backdrop when a photo is uploaded, without changing the file', async () => {
    const data = await photo(1600, 1600, { left: 560, top: 120, width: 480, height: 1480 })
    const { fields, file } = await upload(data)
    expect(file.data).toBe(data)
    expect(fields.subject).toEqual({ x: 0.35, y: 0.075, w: 0.3, h: 0.925 })
  })

  it('records nothing useful for a photo without a plain background', async () => {
    const noise = await sharp(Buffer.from(Array.from({ length: 300 * 300 * 3 }, (_, i) => (i * 7919) % 251)), { raw: { width: 300, height: 300, channels: 3 } }).jpeg().toBuffer()
    const { fields } = await upload(noise)
    const subject = fields.subject as { w: number | null }
    expect(subject.w === null || subject.w > 0.9).toBe(true)
  })

  it('still trims a logo when asked, and only then changes the file', async () => {
    const data = await photo(800, 400, { left: 300, top: 150, width: 200, height: 100 })
    const { file } = await upload(data, { trimEdges: true })
    expect(file.data).not.toBe(data)
    expect((await sharp(file.data).metadata()).width).toBeLessThan(400)
  })

  it('frames a full-length photo to the upper body and leaves a tight portrait alone', () => {
    const wide = portraitFrame({ x: 0.35, y: 0.075, w: 0.3, h: 0.925 }, 1600, 1600)
    expect(wide).not.toBeNull()
    // The person (30 % of the photo) becomes about 70 % of the card width.
    expect(wide!.width).toBeCloseTo(238.1, 0)
    expect(wide!.marginLeft).toBeLessThan(0)
    expect(wide!.marginTop).toBeLessThan(0)
    // Never shows past the left edge or below the photo in a square card.
    const visibleBottom = (-wide!.marginTop + 100) / wide!.width
    expect(visibleBottom).toBeLessThanOrEqual(1)
    expect(portraitFrame({ x: 0.02, y: 0.01, w: 0.96, h: 0.99 }, 1200, 1500)).toBeNull()
    expect(portraitFrame(null, 1200, 1500)).toBeNull()
  })

  it('ignores tiny areas (noise rather than a person)', () => {
    expect(subjectFromTrim({ width: 1000, height: 1000 }, { width: 40, height: 40, trimOffsetLeft: -10, trimOffsetTop: -10 })).toBeNull()
  })
})
