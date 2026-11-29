// Project videos hosted on YouTube or Vimeo (Adi, 2026-11-29, preview): a
// project can link one video, optionally cut to a start and end time. The
// page shows the project's own image with a play button and loads the
// player only after a click (no third-party request before that); YouTube
// runs in its privacy-enhanced mode. Other platforms are plain links.

export type VideoProvider = 'youtube' | 'vimeo'

export interface ExternalVideo {
  provider: VideoProvider
  id: string
  /** Seconds. */
  start?: number
  end?: number
}

const youtubeId = /^[A-Za-z0-9_-]{11}$/

/** Reads a YouTube or Vimeo address in any common form, or returns null. */
export function parseVideoUrl(value: unknown): Pick<ExternalVideo, 'provider' | 'id'> | null {
  if (typeof value !== 'string' || !value.trim()) return null
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  const host = url.hostname.replace(/^(www|m|music)\./, '')
  const parts = url.pathname.split('/').filter(Boolean)
  if (host === 'youtu.be') return parts[0] && youtubeId.test(parts[0]) ? { provider: 'youtube', id: parts[0] } : null
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id = url.searchParams.get('v') ?? (['shorts', 'embed', 'live', 'v'].includes(parts[0] ?? '') ? parts[1] : undefined)
    return id && youtubeId.test(id) ? { provider: 'youtube', id } : null
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = [...parts].reverse().find((part) => /^\d{6,12}$/.test(part))
    return id ? { provider: 'vimeo', id } : null
  }
  return null
}

/** "1:30", "01:02:03" or "90" → seconds; empty → undefined; invalid → null. */
export function parseTimestamp(value: unknown): number | undefined | null {
  if (value === undefined || value === null) return undefined
  const text = String(value).trim()
  if (!text) return undefined
  if (/^\d{1,5}$/.test(text)) return Number(text)
  const match = /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/.exec(text)
  if (!match) return null
  const [, hours, minutes, seconds] = match
  if (Number(seconds) > 59 || (hours !== undefined && Number(minutes) > 59)) return null
  return Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds)
}

export function formatTimestamp(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

/** The validated video, or null (an end before the start is dropped). */
export function externalVideo(url: unknown, start?: unknown, end?: unknown): ExternalVideo | null {
  const parsed = parseVideoUrl(url)
  if (!parsed) return null
  const from = parseTimestamp(start) ?? undefined
  const to = parseTimestamp(end) ?? undefined
  return { ...parsed, start: from || undefined, end: to !== undefined && to > (from ?? 0) ? to : undefined }
}

/** Player address, loaded only after the visitor presses play. */
export function embedUrl(video: ExternalVideo) {
  if (video.provider === 'youtube') {
    const params = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1' })
    if (video.start) params.set('start', String(video.start))
    if (video.end) params.set('end', String(video.end))
    return `https://www.youtube-nocookie.com/embed/${video.id}?${params}`
  }
  // Vimeo supports a start time; it has no end parameter.
  const params = new URLSearchParams({ autoplay: '1', dnt: '1' })
  return `https://player.vimeo.com/video/${video.id}?${params}${video.start ? `#t=${video.start}s` : ''}`
}

/** The original page, for "watch the full video". */
export function watchUrl(video: ExternalVideo) {
  return video.provider === 'youtube' ? `https://www.youtube.com/watch?v=${video.id}` : `https://vimeo.com/${video.id}`
}

/** Length of the cut, when both ends are known. */
export function clipLength(video: ExternalVideo) {
  return video.end ? video.end - (video.start ?? 0) : undefined
}
