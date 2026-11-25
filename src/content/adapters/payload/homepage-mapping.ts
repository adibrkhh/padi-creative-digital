import type { ContentLocale } from '../../contracts/content-service'
import type { HeroMedia, HeroSectionContent, ProjectCard } from '../../contracts/homepage'

// Payload document → homepage contract mapping (C01). Pure functions, kept
// apart from the Payload loader so they are unit-tested without a database.

export interface MediaDoc {
  url?: string | null
  mimeType?: string | null
  width?: number | null
  height?: number | null
  alt?: { indonesia?: string | null; english?: string | null } | null
}

const isMedia = (value: unknown): value is MediaDoc => typeof value === 'object' && value !== null && 'url' in value

/** Site-relative URL: media are served by Payload's file route (signed R2 redirect). */
export function mediaPath(media: MediaDoc): string | null {
  if (!media.url) return null
  try {
    return new URL(media.url, 'http://local.invalid').pathname
  } catch {
    return null
  }
}

const altText = (media: MediaDoc, locale: ContentLocale) => (locale === 'id' ? media.alt?.indonesia : media.alt?.english) ?? media.alt?.indonesia ?? ''

export function mapHero(doc: Record<string, unknown> | null, locale: ContentLocale, labels: HeroSectionContent): HeroSectionContent | null {
  if (!doc || typeof doc.heading !== 'string' || !doc.heading.trim()) return null
  const cta = (value: unknown, fallback: HeroSectionContent['primaryCta']) => {
    const group = value as { label?: string; path?: string } | null
    return group?.label && group.path ? { label: group.label, path: group.path } : fallback
  }
  const media: HeroMedia[] = []
  for (const [index, slot] of ((doc.media as Array<{ id?: string; file?: unknown; poster?: unknown }> | null) ?? []).entries()) {
    if (!isMedia(slot.file)) continue
    const src = mediaPath(slot.file)
    if (!src) continue
    const poster = isMedia(slot.poster) ? mediaPath(slot.poster) ?? undefined : undefined
    media.push({
      key: slot.id ?? `hero-${index}`,
      type: slot.file.mimeType?.startsWith('video/') ? 'video' : 'image',
      src,
      alt: altText(slot.file, locale),
      width: slot.file.width ?? 1200,
      height: slot.file.height ?? 1500,
      poster,
      demo: false,
    })
  }
  return {
    ...labels,
    kicker: typeof doc.kicker === 'string' && doc.kicker ? doc.kicker : labels.kicker,
    heading: doc.heading,
    descriptor: typeof doc.descriptor === 'string' ? doc.descriptor : labels.descriptor,
    primaryCta: cta(doc.primaryCta, labels.primaryCta),
    secondaryCta: cta(doc.secondaryCta, labels.secondaryCta),
    media: media.slice(0, 3),
  }
}

export function mapProjects(docs: Array<Record<string, unknown>>, locale: ContentLocale): ProjectCard[] {
  const cards: ProjectCard[] = []
  for (const doc of docs) {
    if (!isMedia(doc.poster) || typeof doc.title !== 'string' || typeof doc.slug !== 'string') continue
    const posterSrc = mediaPath(doc.poster)
    if (!posterSrc) continue
    const video = isMedia(doc.video) ? mediaPath(doc.video) : null
    cards.push({
      key: String(doc.id),
      slug: doc.slug,
      title: doc.title,
      category: typeof doc.category === 'string' ? doc.category : '',
      year: typeof doc.year === 'string' && doc.year ? doc.year : undefined,
      poster: { src: posterSrc, alt: altText(doc.poster, locale) || doc.title, width: doc.poster.width ?? 1200, height: doc.poster.height ?? 900 },
      video: video ? { src: video, type: (doc.video as MediaDoc).mimeType ?? 'video/mp4' } : undefined,
      demo: false,
    })
  }
  return cards.slice(0, 6)
}

