import type { ContentLocale } from '../../contracts/content-service'
import { servicePillarKeys, type ServicePillarKey } from '../../contracts/homepage'
import type { WorkCard, WorkDetail, WorkMedia } from '../../contracts/work'
import { projectLabel } from '../../../domain/content/service-pillars'
import { isFullVideoUrl, workFormat } from '../../../domain/content/work-format'
import { altText, isMedia, mediaPath, projectCover, type MediaDoc } from './homepage-mapping'

// P01: Payload project documents -> CMS-neutral Work shapes (pure, tested).
// A project needs a title (on /en the Indonesian one when English is empty,
// via the adapter's locale fallback) and a cover (poster image, or the video
// itself for a video-only project, P08).

type Doc = Record<string, unknown>
const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)
const isPillar = (value: unknown): value is ServicePillarKey => (servicePillarKeys as readonly unknown[]).includes(value)

export function mapWorkCard(doc: Doc, locale: ContentLocale): WorkCard | null {
  const title = text(doc.title)
  if (!title || typeof doc.slug !== 'string') return null
  const poster = projectCover(doc, title, locale)
  if (!poster) return null
  const video = isMedia(doc.video) ? mediaPath(doc.video) : null
  return {
    key: String(doc.id),
    slug: doc.slug,
    title,
    category: projectLabel(doc.category, doc.services, locale),
    year: text(doc.year),
    poster,
    video: video ? { src: video, type: (doc.video as MediaDoc).mimeType ?? 'video/mp4' } : undefined,
    services: Array.isArray(doc.services) ? doc.services.filter(isPillar) : [],
    format: workFormat(doc.format, Boolean(video)),
    fullVideoUrl: isFullVideoUrl(doc.fullVideoUrl) ? doc.fullVideoUrl.trim() : undefined,
    demo: false,
  }
}

function galleryItem(entry: unknown, locale: ContentLocale, fallbackAlt: string): WorkMedia | null {
  if (!entry || typeof entry !== 'object') return null
  const { media, caption } = entry as { media?: unknown; caption?: unknown }
  if (!isMedia(media)) return null
  const captionText = text(caption)
  if (media.mimeType?.startsWith('video/')) {
    const src = mediaPath(media)
    return src ? { kind: 'video', src, type: media.mimeType, width: media.width ?? 1600, height: media.height ?? 900, caption: captionText } : null
  }
  if (!media.mimeType?.startsWith('image/')) return null
  const src = mediaPath(media)
  return src ? { kind: 'image', src, alt: altText(media, locale) || captionText || fallbackAlt, width: media.width ?? 1600, height: media.height ?? 1200, caption: captionText } : null
}

const caseKeys = ['challenge', 'approach', 'solution', 'outcome'] as const

export function mapWorkDetail(doc: Doc, locale: ContentLocale, next?: { slug: string; title: string }): WorkDetail | null {
  const card = mapWorkCard(doc, locale)
  if (!card) return null
  const template = doc.template === 'case' ? 'case' : 'visual'
  const caseGroup = (doc.caseStudy ?? {}) as Record<string, unknown>
  const client = doc.client && typeof doc.client === 'object' ? text((doc.client as { name?: unknown }).name) : undefined
  const seo = (doc.seo ?? {}) as { title?: unknown; description?: unknown }
  // S01 (Adi, 2026-11-30): the poster (or its video) always opens the page,
  // so it is never uploaded twice; the gallery follows without repeating it.
  const posterId = isMedia(doc.poster) ? (doc.poster as { id?: unknown }).id : undefined
  const gallery = (Array.isArray(doc.gallery) ? doc.gallery : [])
    .filter((entry) => !(entry && typeof entry === 'object' && isMedia((entry as { media?: unknown }).media) && ((entry as { media: { id?: unknown } }).media.id === posterId)))
    .map((entry) => galleryItem(entry, locale, card.title)).filter((item): item is WorkMedia => Boolean(item))
  return {
    ...card,
    summary: text(doc.summary),
    template,
    client,
    caseStudy: template === 'case' ? caseKeys.flatMap((key) => (text(caseGroup[key]) ? [{ key, text: text(caseGroup[key]) as string }] : [])) : [],
    gallery: [card.video
      ? { kind: 'video', src: card.video.src, type: card.video.type, poster: card.poster.fromVideo ? undefined : card.poster.src, width: card.poster.width, height: card.poster.height }
      : { kind: 'image', ...card.poster }, ...gallery],
    seo: { title: text(seo.title), description: text(seo.description) },
    next,
  }
}
