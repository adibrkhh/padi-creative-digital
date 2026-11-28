// C06 (Adi, 2026-11-28): portraits come in every size and framing (a tight
// head-and-shoulders shot next to a full-length photo with lots of studio
// backdrop). On upload the server finds the person, i.e. the area that
// differs from a plain background (see Media), and stores it as fractions of
// the image. The website then shows every portrait the same way: from the
// top of the head down to the upper body, filling the card.

/** The person in the photo, as fractions (0–1) of the image width and height. */
export interface SubjectBox {
  x: number
  y: number
  w: number
  h: number
}

/** How to place the full image inside the card; percentages of the card width. */
export interface PortraitFrame {
  width: number
  marginLeft: number
  marginTop: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const round = (value: number) => Math.round(value * 100) / 100
const round4 = (value: number) => Math.round(value * 10000) / 10000

/** Turns sharp's trim result into a subject box, or null when nothing useful was found. */
export function subjectFromTrim(original: { width: number; height: number }, trimmed: { width: number; height: number; trimOffsetLeft?: number; trimOffsetTop?: number }): SubjectBox | null {
  if (!original.width || !original.height || !trimmed.width || !trimmed.height) return null
  const box = {
    x: Math.abs(trimmed.trimOffsetLeft ?? 0) / original.width,
    y: Math.abs(trimmed.trimOffsetTop ?? 0) / original.height,
    w: trimmed.width / original.width,
    h: trimmed.height / original.height,
  }
  // A tiny area is noise rather than a person.
  if (box.w < 0.08 || box.h < 0.15) return null
  return { x: round4(box.x), y: round4(box.y), w: round4(box.w), h: round4(box.h) }
}


/**
 * The framing for a card at most as tall as it is wide (square on desktops,
 * 5:4 on phones): the subject's width plus a margin fills the card, a little
 * headroom above the head, never showing past the image edges. Null keeps
 * the plain "cover from the top" display (no subject found, or the photo is
 * already framed tightly).
 */
export function portraitFrame(subject: SubjectBox | null | undefined, imageWidth: number, imageHeight: number): PortraitFrame | null {
  if (!subject || !imageWidth || !imageHeight) return null
  const { x, y, w } = subject
  if (![x, y, w].every((value) => Number.isFinite(value)) || w <= 0 || w > 1) return null
  // Already a tight portrait: nothing to gain.
  if (w > 0.8 && y < 0.06) return null
  const ratio = imageHeight / imageWidth
  let rw = clamp(w * 1.4, 0.3, 1)
  const headroom = 0.08 * rw / ratio
  const ry = clamp(y - headroom, 0, 1)
  // The visible part must reach the bottom of a square card.
  rw = Math.min(rw, (1 - ry) * ratio)
  if (rw <= 0.05) return null
  const rx = clamp(x + w / 2 - rw / 2, 0, 1 - rw)
  return { width: round(100 / rw), marginLeft: round((-rx / rw) * 100), marginTop: round((-ry * ratio / rw) * 100) }
}
