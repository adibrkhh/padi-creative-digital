import type { ContentLocale } from '../../contracts/content-service'
import { servicePillarKeys, type ServicePillarKey } from '../../contracts/homepage'
import type { WorkCard, WorkDetail, WorkMedia } from '../../contracts/work'
import { altText, cardImage, isMedia, mediaPath, type MediaDoc } from './homepage-mapping'
import { externalVideo } from '../../../domain/content/video-link'
import { isSocialPlatform, socialLabels } from '../../../domain/content/social-platforms'

// P01: Payload project documents -> CMS-neutral Work shapes (pure, tested).
// A language version needs its own title (no Indonesian on /en) and a poster.

type Doc = Record<string, unknown>
const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)
/** The chosen video source; older projects without a choice keep their upload. */
const videoSource = (doc: Doc) => (doc.videoSource === 'upload' || doc.videoSource === 'link' || doc.videoSource === 'none' ? doc.videoSource : doc.video ? 'upload' : 'none')
const isPillar = (value: unknown): value is ServicePillarKey => (servicePillarKeys as readonly unknown[]).includes(value)

export function mapWorkCard(doc: Doc, locale: ContentLocale): WorkCard | null {
  const title = text(doc.title)
  if (!title || typeof doc.slug !== 'string' || !isMedia(doc.poster)) return null
  const poster = cardImage(doc.poster)
  if (!poster) return null
  const video = videoSource(doc) === 'upload' && isMedia(doc.video) ? mediaPath(doc.video) : null
  return {
    key: String(doc.id),
    slug: doc.slug,
    title,
    category: text(doc.category) ?? '',
    year: text(doc.year),
    poster: { src: poster.src, alt: altText(doc.poster, locale) || title, width: poster.width ?? 1200, height: poster.height ?? 900 },
    video: video ? { src: video, type: (doc.video as MediaDoc).mimeType ?? 'video/mp4' } : undefined,
    services: Array.isArray(doc.services) ? doc.services.filter(isPillar) : [],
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
  const gallery = (Array.isArray(doc.gallery) ? doc.gallery : []).map((entry) => galleryItem(entry, locale, card.title)).filter((item): item is WorkMedia => Boolean(item))
  return {
    ...card,
    summary: text(doc.summary),
    template,
    client,
    caseStudy: template === 'case' ? caseKeys.flatMap((key) => (text(caseGroup[key]) ? [{ key, text: text(caseGroup[key]) as string }] : [])) : [],
    // The poster (or its video) opens the page when no gallery is set.
    gallery: gallery.length ? gallery : [card.video
      ? { kind: 'video', src: card.video.src, type: card.video.type, poster: card.poster.src, width: card.poster.width, height: card.poster.height }
      : { kind: 'image', ...card.poster }],
    seo: { title: text(seo.title), description: text(seo.description) },
    externalVideo: videoSource(doc) === 'link' ? mapExternalVideo(doc.externalVideo) : undefined,
    socialLinks: mapSocialLinks(doc.socialLinks),
    next,
  }
}

function mapExternalVideo(value: unknown): WorkDetail['externalVideo'] {
  const group = (value ?? {}) as { url?: unknown; start?: unknown; end?: unknown }
  return externalVideo(group.url, group.start, group.end) ?? undefined
}

function mapSocialLinks(value: unknown): WorkDetail['socialLinks'] {
  return (Array.isArray(value) ? value : []).flatMap((entry) => {
    const { platform, url } = (entry ?? {}) as { platform?: unknown; url?: unknown }
    if (!isSocialPlatform(platform) || typeof url !== 'string' || !/^https:\/\/\S+$/.test(url)) return []
    return [{ platform, label: socialLabels[platform], url }]
  }).slice(0, 3)
}
