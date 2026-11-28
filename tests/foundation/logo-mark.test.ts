import { describe, expect, it } from 'vitest'
import { analyzeLogo, opticalScale } from '../../src/domain/media/logo-mark'

type Paint = (x: number, y: number) => [number, number, number, number]

function image(width: number, height: number, paint: Paint) {
  const data = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) data.set(paint(x, y), (y * width + x) * 4)
  return data
}

const inside = (x: number, y: number, left: number, top: number, right: number, bottom: number) => x >= left && x < right && y >= top && y < bottom

describe('logo marks', () => {
  it('removes a plain white background and crops to the mark', () => {
    const logo = image(100, 50, (x, y) => (inside(x, y, 20, 10, 80, 40) ? [20, 20, 20, 255] : [255, 255, 255, 255]))
    const result = analyzeLogo(logo, 100, 50)
    expect(result.kind).toBe('mark')
    if (result.kind !== 'mark') return
    // 60 × 30 mark plus a small margin.
    expect(result.width).toBeGreaterThanOrEqual(60)
    expect(result.width).toBeLessThanOrEqual(64)
    expect(result.height).toBeLessThanOrEqual(34)
    expect(Math.max(...result.ink)).toBe(255)
  })

  it('keeps white text on a black box as the mark (black background removed)', () => {
    const logo = image(100, 100, (x, y) => (inside(x, y, 30, 40, 70, 60) ? [250, 250, 250, 255] : [0, 0, 0, 255]))
    const result = analyzeLogo(logo, 100, 100)
    expect(result).toMatchObject({ kind: 'mark' })
    if (result.kind === 'mark') expect(result.width).toBeLessThan(50)
  })

  it('uses the shape of a transparent logo and keeps details in the opposite tone as holes', () => {
    // A dark badge with a white dot in the middle, on transparency.
    const logo = image(60, 60, (x, y) => {
      if (!inside(x, y, 10, 10, 50, 50)) return [0, 0, 0, 0]
      return inside(x, y, 25, 25, 35, 35) ? [255, 255, 255, 255] : [10, 10, 10, 255]
    })
    const result = analyzeLogo(logo, 60, 60)
    expect(result.kind).toBe('mark')
    if (result.kind !== 'mark') return
    const at = (x: number, y: number) => result.ink[y * result.width + x]
    const offset = Math.round((result.width - 40) / 2)
    expect(at(offset + 2, offset + 2)).toBe(255)
    expect(at(offset + 20, offset + 20)).toBe(0)
  })

  it('leaves logos on a busy background as they are', () => {
    const gradient = image(100, 50, (x) => [Math.round(x * 2.5), Math.round(x * 2.5), Math.round(x * 2.5), 255])
    expect(analyzeLogo(gradient, 100, 50)).toMatchObject({ kind: 'original' })
  })

  it('leaves an empty or tiny image as it is', () => {
    expect(analyzeLogo(image(40, 40, () => [255, 255, 255, 255]), 40, 40)).toMatchObject({ kind: 'original' })
    expect(analyzeLogo(new Uint8Array(16), 2, 2)).toMatchObject({ kind: 'original' })
  })

  it('balances the size of square and wide logos', () => {
    expect(opticalScale(100, 100)).toBe(1.3)
    const wide = opticalScale(400, 100)
    expect(wide).toBeCloseTo(0.652, 2)
    // Roughly the same area: 1.3² for the square, 4 × 0.65² for the word mark.
    expect(Math.abs(1.3 * 1.3 - 4 * wide * wide)).toBeLessThan(0.1)
    // Very wide marks are capped at 4.5 × the base height in width.
    expect(opticalScale(1000, 100) * 10).toBeLessThanOrEqual(4.5)
    expect(opticalScale(0, 0)).toBe(1)
  })
})
