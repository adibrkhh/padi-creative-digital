// Logo marks (Adi, 2026-11-28): client logos arrive in every form (white,
// black or grey boxes, seals, wide word marks). To show them calmly side by
// side, each logo becomes a one-colour silhouette: its plain background is
// removed and the rest becomes "ink" that the website paints in the theme
// colour. A logo whose background is not plain (a gradient or a photo) is
// left as it is. Works on raw RGBA pixels, so it is tested without images.

export interface LogoMark {
  kind: 'mark'
  /** Ink strength per pixel (0–255) inside `box`, row by row. */
  ink: Uint8Array
  width: number
  height: number
}
export type LogoAnalysis = LogoMark | { kind: 'original'; reason: string }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}
const luminance = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255

function borderIndexes(width: number, height: number) {
  const indexes: number[] = []
  const step = Math.max(1, Math.floor(Math.max(width, height) / 200))
  for (let x = 0; x < width; x += step) indexes.push(x, (height - 1) * width + x)
  for (let y = 0; y < height; y += step) indexes.push(y * width, y * width + width - 1)
  return indexes
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)] ?? 0
}

/**
 * Turns RGBA pixels into a silhouette, or explains why the logo stays as is.
 * Transparent logos: the opaque part is ink, except details in the opposite
 * tone (white text on a black badge stays a hole). Opaque logos: the colour
 * of the edges is the background; everything clearly different is ink.
 */
export function analyzeLogo(rgba: Uint8Array, width: number, height: number): LogoAnalysis {
  if (width < 8 || height < 8 || rgba.length < width * height * 4) return { kind: 'original', reason: 'too small' }
  const pixels = width * height
  const ink = new Uint8Array(pixels)
  const border = borderIndexes(width, height)
  const transparentEdges = border.filter((index) => rgba[index * 4 + 3] < 16).length / border.length

  if (transparentEdges >= 0.6) {
    // Majority tone of the visible part decides which tone is ink.
    let sum = 0
    let weight = 0
    for (let index = 0; index < pixels; index += 1) {
      const alpha = rgba[index * 4 + 3] / 255
      if (alpha < 0.1) continue
      sum += luminance(rgba[index * 4], rgba[index * 4 + 1], rgba[index * 4 + 2]) * alpha
      weight += alpha
    }
    if (weight === 0) return { kind: 'original', reason: 'empty' }
    const darkLogo = sum / weight < 0.5
    for (let index = 0; index < pixels; index += 1) {
      const alpha = rgba[index * 4 + 3] / 255
      if (alpha === 0) continue
      const lum = luminance(rgba[index * 4], rgba[index * 4 + 1], rgba[index * 4 + 2])
      const tone = darkLogo ? 1 - lum : lum
      ink[index] = Math.round(255 * alpha * smoothstep(0.2, 0.5, tone))
    }
  } else {
    const edges = border.map((index) => [rgba[index * 4], rgba[index * 4 + 1], rgba[index * 4 + 2]])
    const background = [0, 1, 2].map((channel) => median(edges.map((edge) => edge[channel])))
    const distance = (r: number, g: number, b: number) => Math.hypot(r - background[0], g - background[1], b - background[2])
    const plain = edges.filter(([r, g, b]) => distance(r, g, b) < 48).length / edges.length
    if (plain < 0.9) return { kind: 'original', reason: 'background is not plain' }
    for (let index = 0; index < pixels; index += 1) {
      const alpha = rgba[index * 4 + 3] / 255
      ink[index] = Math.round(255 * alpha * smoothstep(30, 90, distance(rgba[index * 4], rgba[index * 4 + 1], rgba[index * 4 + 2])))
    }
  }

  // Crop to the ink, with a small margin.
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  let covered = 0
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (ink[y * width + x] < 40) continue
      covered += 1
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      if (y > bottom) bottom = y
    }
  }
  const coverage = covered / pixels
  if (right < 0 || coverage < 0.003) return { kind: 'original', reason: 'no visible mark' }
  // Almost everything is ink: the "background" guess was wrong.
  if (coverage > 0.85) return { kind: 'original', reason: 'mark fills the image' }
  const margin = Math.round(Math.max(right - left, bottom - top) * 0.02)
  left = Math.max(0, left - margin)
  top = Math.max(0, top - margin)
  right = Math.min(width - 1, right + margin)
  bottom = Math.min(height - 1, bottom + margin)
  const boxWidth = right - left + 1
  const boxHeight = bottom - top + 1
  const cropped = new Uint8Array(boxWidth * boxHeight)
  for (let y = 0; y < boxHeight; y += 1) cropped.set(ink.subarray((top + y) * width + left, (top + y) * width + left + boxWidth), y * boxWidth)
  return { kind: 'mark', ink: cropped, width: boxWidth, height: boxHeight }
}

/**
 * Optical size: logos get about the same visual area, so a square seal is
 * not dwarfed by a wide word mark. Returns the height as a multiple of the
 * base logo height; the width follows from the aspect ratio.
 */
export function opticalScale(width: number, height: number) {
  if (!(width > 0) || !(height > 0)) return 1
  const aspect = width / height
  // Square ≈ 1.3 × base; 4:1 ≈ 0.65 × base; never wider than 4.5 × base.
  let scale = clamp(Math.sqrt(1.7 / aspect), 0.5, 1.3)
  if (scale * aspect > 4.5) scale = 4.5 / aspect
  return Math.round(scale * 1000) / 1000
}
