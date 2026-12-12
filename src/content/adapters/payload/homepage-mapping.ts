import type { ContentLocale } from '../../contracts/content-service'
import { articleShowable } from '../../../domain/content/article'
import { projectLabel } from '../../../domain/content/service-pillars'
import { clientCategories, type ClientCategory, type ClientEntry, type Testimonial } from '../../contracts/homepage'
import type { PackagePrice, PricingPreviewContent } from '../../contracts/homepage'
import { portraitFrame } from '../../../domain/content/portrait-frame'
import type { ArticleTeaser, ExpertiseSectionContent, HeroMedia, HeroSectionContent, ProcessSectionContent, ProjectCard, StudioPerson, StudioSectionContent } from '../../contracts/homepage'

// Payload document → homepage contract mapping (C01). Pure functions, kept
// apart from the Payload loader so they are unit-tested without a database.

export interface MediaSizeDoc {
  url?: string | null
  width?: number | null
  height?: number | null
}

export interface MediaDoc {
  url?: string | null
  /** M01: smaller WebP versions made on upload. */
  sizes?: { card?: MediaSizeDoc | null; thumbnail?: MediaSizeDoc | null } | null
  mimeType?: string | null
  width?: number | null
  height?: number | null
  alt?: { indonesia?: string | null; english?: string | null } | null
  /** C06d: where the person is (fractions), found on upload. */
  subject?: { x?: number | null; y?: number | null; w?: number | null; h?: number | null } | null
}

export const isMedia = (value: unknown): value is MediaDoc => typeof value === 'object' && value !== null && 'url' in value

/** Site-relative URL: media are served by Payload's file route (signed R2 redirect). */
export function mediaPath(media: MediaDoc): string | null {
  if (!media.url) return null
  try {
    return new URL(media.url, 'http://local.invalid').pathname
  } catch {
    return null
  }
}

/** M01: the 1280 px card version when it exists (cards, portrait), else the original. */
export function cardImage(media: MediaDoc): { src: string; width?: number | null; height?: number | null } | null {
  const card = media.sizes?.card
  const cardSrc = card?.url ? mediaPath({ url: card.url }) : null
  if (cardSrc) return { src: cardSrc, width: card?.width, height: card?.height }
  const src = mediaPath(media)
  return src ? { src, width: media.width, height: media.height } : null
}

/**
 * P08 (Adi, 2026-12-11): a project's cover. The poster image when there is
 * one; otherwise a video-only project uses its video (first frame), so a
 * video never has to be uploaded twice as a picture.
 */
export function projectCover(doc: Record<string, unknown>, title: string, locale: ContentLocale): ProjectCard['poster'] | null {
  if (isMedia(doc.poster)) {
    const poster = cardImage(doc.poster)
    if (poster) return { src: poster.src, alt: altText(doc.poster, locale) || title, width: poster.width ?? 1200, height: poster.height ?? 900 }
  }
  const video = isMedia(doc.video) && doc.video.mimeType?.startsWith('video/') ? doc.video : null
  const src = video ? mediaPath(video) : null
  // Portrait by default: most short clips are 9:16.
  return video && src ? { src, alt: title, width: video.width ?? 1080, height: video.height ?? 1920, fromVideo: true } : null
}

export const altText = (media: MediaDoc, locale: ContentLocale) => (locale === 'en' && media.alt?.english?.trim() ? media.alt.english : media.alt?.indonesia) ?? ''

// Per field: an empty text (e.g. English not written yet) keeps the approved
// static copy for that language; the media come from the CMS regardless.
export function mapHero(doc: Record<string, unknown> | null, locale: ContentLocale, labels: HeroSectionContent): HeroSectionContent | null {
  if (!doc) return null
  const filled = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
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
  // Nothing published yet: keep the static hero.
  if (!filled(doc.heading) && !media.length) return null
  return {
    ...labels,
    kicker: filled(doc.kicker) ? doc.kicker : labels.kicker,
    heading: filled(doc.heading) ? doc.heading : labels.heading,
    descriptor: filled(doc.descriptor) ? doc.descriptor : labels.descriptor,
    primaryCta: cta(doc.primaryCta, labels.primaryCta),
    secondaryCta: cta(doc.secondaryCta, labels.secondaryCta),
    media: media.slice(0, 3),
  }
}

/** S01: hero media taken from featured projects (first three, in order). */
export function heroFromProjects(projects: ProjectCard[]): HeroMedia[] {
  return projects.slice(0, 3).map((project) => project.video
    ? { key: `project-${project.key}`, type: 'video', src: project.video.src, alt: project.poster.alt, width: project.poster.width, height: project.poster.height, poster: project.poster.fromVideo ? undefined : project.poster.src, demo: project.demo }
    : { key: `project-${project.key}`, type: 'image', src: project.poster.src, alt: project.poster.alt, width: project.poster.width, height: project.poster.height, demo: project.demo })
}

export function mapProjects(docs: Array<Record<string, unknown>>, locale: ContentLocale): ProjectCard[] {
  const cards: ProjectCard[] = []
  for (const doc of docs) {
    if (typeof doc.title !== 'string' || !doc.title.trim() || typeof doc.slug !== 'string') continue
    const poster = projectCover(doc, doc.title, locale)
    if (!poster) continue
    const video = isMedia(doc.video) ? mediaPath(doc.video) : null
    cards.push({
      key: String(doc.id),
      slug: doc.slug,
      title: doc.title,
      category: projectLabel(doc.category, doc.services, locale),
      year: typeof doc.year === 'string' && doc.year ? doc.year : undefined,
      poster,
      video: video ? { src: video, type: (doc.video as MediaDoc).mimeType ?? 'video/mp4' } : undefined,
      demo: false,
    })
  }
  return cards.slice(0, 6)
}


// ---------- C02a: Services, Process, Studio ----------
// Every text falls back to the approved static copy when the CMS field is
// empty (e.g. only the Indonesian version was edited), so a half-filled
// language never shows blanks or the other language.

const text = (value: unknown, fallback: string) => (typeof value === 'string' && value.trim() ? value : fallback)
type Doc = Record<string, unknown> | null | undefined
const group = (doc: Doc, name: string) => ((doc?.[name] ?? null) as Record<string, unknown> | null)

const servicePillarFields = { 'digital-marketing-growth': 'marketing', 'creative-branding': 'branding', 'website-development': 'website', 'content-social-media': 'content' } as const

export function mapServices(doc: Doc, fallback: ExpertiseSectionContent): ExpertiseSectionContent {
  if (!doc) return fallback
  return {
    ...fallback,
    kicker: text(doc.kicker, fallback.kicker),
    heading: text(doc.heading, fallback.heading),
    pricingLinkLabel: text(doc.pricingLinkLabel, fallback.pricingLinkLabel),
    pillars: fallback.pillars.map((pillar) => {
      const source = group(doc, servicePillarFields[pillar.key])
      const items = Array.isArray(source?.items)
        ? (source.items as Array<{ id?: string; title?: unknown }>).filter((item) => typeof item.title === 'string' && item.title.trim())
        : []
      return {
        ...pillar,
        title: text(source?.title, pillar.title),
        summary: text(source?.summary, pillar.summary),
        services: items.length ? items.map((item, index) => ({ key: item.id ?? `${pillar.key}-${index}`, title: item.title as string })) : pillar.services,
      }
    }),
  }
}

const processStepFields = { discover: 'discover', 'audit-strategy': 'auditStrategy', 'create-execute': 'createExecute', 'review-refine': 'reviewRefine', 'deliver-grow': 'deliverGrow' } as const

export function mapProcess(doc: Doc, fallback: ProcessSectionContent): ProcessSectionContent {
  if (!doc) return fallback
  return {
    ...fallback,
    kicker: text(doc.kicker, fallback.kicker),
    heading: text(doc.heading, fallback.heading),
    steps: fallback.steps.map((step) => {
      const source = group(doc, processStepFields[step.key])
      return { ...step, title: text(source?.title, step.title), description: text(source?.description, step.description) }
    }),
  }
}

const linkedinPattern = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/\S+$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const optional = (value: unknown, pattern?: RegExp) => (typeof value === 'string' && value.trim() && (!pattern || pattern.test(value.trim())) ? value.trim() : undefined)

const personalPlatforms: Record<string, string> = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', behance: 'Behance', dribbble: 'Dribbble', x: 'X', threads: 'Threads' }

function personSocials(value: unknown): StudioPerson['socials'] {
  if (!Array.isArray(value)) return undefined
  const socials = value
    .filter((entry): entry is { platform: string; url: string } => typeof entry?.platform === 'string' && entry.platform in personalPlatforms && typeof entry?.url === 'string' && /^https:\/\/\S+$/.test(entry.url))
    .map((entry) => ({ platform: entry.platform, label: personalPlatforms[entry.platform], href: entry.url }))
  return socials.length ? socials : undefined
}

/**
 * C06c: the people come from the CMS list in its order. A row needs a name,
 * a role and a short bio; an English row without a bio uses the approved
 * static copy of the same name, then the Indonesian bio (same row id), so a
 * person is never dropped from one language. Without any usable row the
 * static people are shown.
 */
/** C06d: the same framing for every portrait, from the subject found on upload. */
function photoFrame(media: MediaDoc) {
  const subject = media.subject
  if (!subject || typeof subject.x !== 'number' || typeof subject.y !== 'number' || typeof subject.w !== 'number' || typeof subject.h !== 'number') return undefined
  return portraitFrame({ x: subject.x, y: subject.y, w: subject.w, h: subject.h }, media.width ?? 0, media.height ?? 0) ?? undefined
}

export function mapStudio(doc: Doc, locale: ContentLocale, fallback: StudioSectionContent, sourceDoc?: Doc): StudioSectionContent {
  if (!doc) return fallback
  const paragraphs = [text(doc.intro1, fallback.paragraphs[0] ?? ''), text(doc.intro2, fallback.paragraphs[1] ?? '')].filter(Boolean)
  const sourceRows = new Map((Array.isArray(sourceDoc?.people) ? sourceDoc.people : []).map((row: Record<string, unknown>) => [row?.id, row]))
  const rows = Array.isArray(doc.people) ? (doc.people as Array<Record<string, unknown>>) : []
  const people: StudioPerson[] = []
  rows.forEach((row, index) => {
    const name = optional(row?.name)
    const role = optional(row?.role)
    if (!name || !role) return
    const source = sourceRows.get(row.id) as Record<string, unknown> | undefined
    const staticPerson = fallback.people.find((person) => person.name.toLowerCase() === name.toLowerCase())
    const description = optional(row.description) ?? staticPerson?.description ?? optional(source?.description)
    if (!description) return
    const image = isMedia(row.photo) ? cardImage(row.photo) : null
    people.push({
      key: typeof row.id === 'string' && row.id ? row.id : `person-${index}`,
      name,
      role,
      description,
      photo: image && isMedia(row.photo) ? { src: image.src, alt: altText(row.photo, locale) || name, width: image.width ?? 1280, height: image.height ?? 1600, frame: photoFrame(row.photo) } : undefined,
      bio: optional(row.bio),
      linkedin: optional(row.linkedin, linkedinPattern),
      email: optional(row.email, emailPattern),
      socials: personSocials(row.socials),
    })
  })
  return { ...fallback, kicker: text(doc.kicker, fallback.kicker), heading: text(doc.heading, fallback.heading), paragraphs, people: people.length ? people : fallback.people }
}

// ---------- C02b: Clients and Testimonials ----------
// The loader asks Payload with visitor access (published + approved only);
// mapping still drops anything incomplete.

export function mapClients(docs: Array<Record<string, unknown>>): ClientEntry[] {
  const clients: ClientEntry[] = []
  for (const doc of docs) {
    const category = clientCategories.includes(doc.category as ClientCategory) ? (doc.category as ClientCategory) : undefined
    if (typeof doc.name !== 'string' || !isMedia(doc.logo)) continue
    const logo = cardImage(doc.logo)
    if (!logo) continue
    clients.push({
      key: String(doc.id),
      name: doc.name,
      category,
      logo: { src: logo.src, width: logo.width ?? 320, height: logo.height ?? 160 },
      url: typeof doc.url === 'string' && /^https:\/\/\S+$/.test(doc.url) ? doc.url : undefined,
      demo: false,
    })
  }
  return clients
}

export function mapTestimonials(docs: Array<Record<string, unknown>>): Testimonial[] {
  return docs
    .filter((doc) => typeof doc.quote === 'string' && doc.quote.trim() && typeof doc.speaker === 'string' && typeof doc.attribution === 'string')
    .slice(0, 3)
    .map((doc) => ({ key: String(doc.id), quote: doc.quote as string, speaker: doc.speaker as string, attribution: doc.attribution as string }))
}

// ---------- C03a: Pricing preview from the packages ----------
// PRD 09 "sync homepage preview from the same source": the two approved cards
// keep their copy; their lists are the published package names of that type
// (in panel order) and their price is the lowest approved "starting from"
// amount of that type, otherwise "price on request".

const previewTypes = { 'monthly-retainer': 'retainer', 'custom-projects': 'project' } as const

export function packagePrice(doc: Record<string, unknown>): PackagePrice {
  if (doc.priceType === 'starting_from' && typeof doc.amount === 'number' && doc.amount > 0) {
    return { type: 'starting_from', amount: Math.round(doc.amount), currency: 'IDR', ...(doc.period === 'month' ? { period: 'month' as const } : {}) }
  }
  return { type: 'quote_only' }
}

export function mapPricingPreview(docs: Array<Record<string, unknown>>, base: PricingPreviewContent): PricingPreviewContent {
  if (!docs.length) return base
  return {
    ...base,
    cards: base.cards.map((card) => {
      const ofType = docs.filter((doc) => doc.type === previewTypes[card.key] && typeof doc.title === 'string' && doc.title.trim())
      if (!ofType.length) return card
      const prices = ofType.map(packagePrice).filter((price): price is Extract<PackagePrice, { type: 'starting_from' }> => price.type === 'starting_from')
      const lowest = prices.sort((a, b) => a.amount - b.amount)[0]
      return { ...card, items: ofType.map((doc) => doc.title as string), price: lowest ?? { type: 'quote_only' } }
    }),
  }
}

// ---------- C03b: Insights (articles) ----------
// Published, featured articles in panel order: [main, supporting ×3]. A
// language version shows only once it is filled and a person ticked
// "reviewed" for it (PRD 10: machine translation is never shown unreviewed).
export function mapArticles(docs: Array<Record<string, unknown>>, locale: ContentLocale, { requireReviewed = true }: { requireReviewed?: boolean } = {}): ArticleTeaser[] {
  const teasers: ArticleTeaser[] = []
  for (const doc of docs) {
    if (!articleShowable(doc, { requireReviewed }) || !isMedia(doc.cover)) continue
    const cover = cardImage(doc.cover)
    if (!cover) continue
    const title = String(doc.title)
    const category = doc.category && typeof doc.category === 'object' ? (doc.category as { name?: unknown }).name : undefined
    teasers.push({
      key: String(doc.id),
      slug: String(doc.slug),
      title,
      excerpt: typeof doc.excerpt === 'string' ? doc.excerpt : '',
      category: typeof category === 'string' ? category : '',
      cover: { src: cover.src, alt: altText(doc.cover, locale) || title, width: cover.width ?? 1600, height: cover.height ?? 1000 },
      demo: false,
    })
  }
  return teasers.slice(0, 4)
}
