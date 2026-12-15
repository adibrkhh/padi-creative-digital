// Adi (2026-11-30, preview): projects on /work are grouped by format, each
// with its own grid — portrait video cards, photos and designs.

export const workFormats = ['video', 'photo', 'design'] as const
export type WorkFormat = (typeof workFormats)[number]

const isFormat = (value: unknown): value is WorkFormat => (workFormats as readonly unknown[]).includes(value)

/** The chosen format, or (empty) Video when there is a preview video, otherwise Design. */
export function workFormat(value: unknown, hasVideo: boolean): WorkFormat {
  return isFormat(value) ? value : hasVideo ? 'video' : 'design'
}

/** A full https address of the original video (any platform). */
export function isFullVideoUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' && url.hostname.includes('.')
  } catch {
    return false
  }
}

/** Projects grouped by format in a fixed order; empty groups are left out. */
export function groupByFormat<T extends { format: WorkFormat }>(projects: T[]) {
  return workFormats
    .map((format) => ({ format, projects: projects.filter((project) => project.format === format) }))
    .filter((group) => group.projects.length > 0)
}
