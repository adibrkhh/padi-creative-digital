import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { trimUploadedImage } from '../../src/collections/Media'

// M01: "Pangkas ruang kosong" trims empty edges of an uploaded logo only when asked.
async function logoWithMargins() {
  const mark = await sharp({ create: { width: 100, height: 40, channels: 4, background: { r: 20, g: 20, b: 20, alpha: 1 } } }).png().toBuffer()
  return sharp({ create: { width: 400, height: 300, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: mark, left: 150, top: 130 }])
    .png()
    .toBuffer()
}

const run = async (data: Buffer, trimEdges: boolean, mimetype = 'image/png') => {
  const file = { data, mimetype, name: 'logo.png', size: data.length }
  await trimUploadedImage({ args: { req: { file }, data: { trimEdges } }, operation: 'create' } as never)
  return sharp(file.data).metadata()
}

describe('M01 logo trim', () => {
  it('trims transparent edges when ticked', async () => {
    const meta = await run(await logoWithMargins(), true)
    expect([meta.width, meta.height]).toEqual([100, 40])
  })

  it('leaves images untouched when not ticked or not a bitmap', async () => {
    const original = await logoWithMargins()
    expect((await run(original, false)).width).toBe(400)
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>')
    const file = { data: svg, mimetype: 'image/svg+xml', name: 'logo.svg', size: svg.length }
    await trimUploadedImage({ args: { req: { file }, data: { trimEdges: true } }, operation: 'create' } as never)
    expect(file.data).toBe(svg)
  })
})
