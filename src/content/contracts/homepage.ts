// CMS-independent homepage section contracts. Adapters (static now, Payload
// later) map their storage to these shapes; public UI depends only on them.
import type { ContentLocale } from './content-service'

/** Stable identifiers for the five approved process steps (PRD 08). */
export const processStepKeys = ['discover', 'audit-strategy', 'create-execute', 'review-refine', 'deliver-grow'] as const
export type ProcessStepKey = (typeof processStepKeys)[number]

export interface ProcessStep {
  key: ProcessStepKey
  title: string
  description: string
}

export interface ProcessSectionContent {
  kicker: string
  heading: string
  steps: ProcessStep[]
}

/** Canonical identifiers for the four approved service pillars (PRD 05). */
export const servicePillarKeys = ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media'] as const
export type ServicePillarKey = (typeof servicePillarKeys)[number]

export interface ServiceItem {
  key: string
  title: string
}

export interface ServicePillar {
  key: ServicePillarKey
  title: string
  /** One-sentence localized summary shown when the pillar is expanded. */
  summary: string
  services: ServiceItem[]
}

export interface ExpertiseSectionContent {
  kicker: string
  heading: string
  /** Label of the per-pillar link to the matching Pricing section. */
  pricingLinkLabel: string
  pillars: ServicePillar[]
}

/** One of the three CMS-chosen Hero media slots (PRD 03). */
export interface HeroMedia {
  key: string
  type: 'image' | 'video'
  src: string
  /** Required, localized alternative text (PRD 03 validation rule). */
  alt: string
  width: number
  height: number
  /** Poster image for video slots. */
  poster?: string
  /** True for development/staging DEMO placeholders (AGENTS rule 14). */
  demo: boolean
}

export interface HeroCta {
  label: string
  /** Locale-relative path, e.g. `/work`; the UI prefixes the locale. */
  path: string
}

export interface HeroSectionContent {
  kicker: string
  heading: string
  descriptor: string
  primaryCta: HeroCta
  secondaryCta: HeroCta
  /** Zero to three slots; the gallery is omitted when empty. */
  media: HeroMedia[]
  galleryLabel: string
  previousLabel: string
  nextLabel: string
  /** Template for slide names, with `{current}` and `{total}`. */
  slideLabel: string
}

/** A featured project card (PRD 04), already in the CMS featured order. */
export interface ProjectCard {
  key: string
  slug: string
  title: string
  category: string
  /** Optional; shown only when supplied. */
  year?: string
  /**
   * The cover image. P08: a video-only project has none; then `src` is the
   * video itself and `fromVideo` is true (its first frame is the cover).
   */
  poster: { src: string; alt: string; width: number; height: number; fromVideo?: boolean }
  /** Optional muted preview video; the poster is the fallback. */
  video?: { src: string; type: string }
  demo: boolean
}

export interface SelectedWorksContent {
  kicker: string
  heading: string
  viewAllLabel: string
  /** Locale-relative path of the full Work page. */
  viewAllPath: string
  /** Hover/focus cue on each card, e.g. "View project". */
  viewProjectLabel: string
  /** Accessible name template for the per-video sound toggle, `{title}`. */
  soundLabel: string
  /** Card button that opens the full video in a modal, e.g. "Watch full". */
  watchFullLabel: string
  /** Card button that opens the large image in a modal, e.g. "View". */
  viewImageLabel: string
  /** Accessible name templates for those buttons, `{title}`. */
  watchFullAriaLabel: string
  viewImageAriaLabel: string
  /** Modal close button. */
  closeLabel: string
  /** Zero to six featured projects; the section is omitted when empty. */
  projects: ProjectCard[]
}

export interface StudioPerson {
  key: string
  name: string
  role: string
  /** One or two sentences shown on the card. */
  description: string
  /**
   * C06: authentic portrait; initials are shown while it is missing. `frame`
   * places the whole image so the person fills the card alike in every
   * photo (percentages of the card width); without it the photo covers the
   * card from the top.
   */
  photo?: { src: string; alt: string; width: number; height: number; frame?: { width: number; marginLeft: number; marginTop: number } }
  /** Optional longer bio behind "Read bio". */
  bio?: string
  linkedin?: string
  email?: string
  /** C06b: other personal accounts, shown as small icons. */
  socials?: Array<{ platform: string; label: string; href: string }>
}

/** C06 carousel controls; {index}, {total} and {name} are filled in. */
export interface StudioCarouselLabels {
  carousel: string
  slide: string
  previous: string
  next: string
  show: string
  readBio: string
  closeBio: string
  linkedin: string
  email: string
  /** e.g. "{name} on {platform}". */
  social: string
}

export interface StudioSectionContent {
  kicker: string
  heading: string
  paragraphs: string[]
  people: StudioPerson[]
  labels: StudioCarouselLabels
  /** Development/staging only: marks a card whose authentic photo is missing. */
  photoPendingLabel?: string
}

/** PRD 07 attribution categories; never mix founder experience with studio work. */
export const clientCategories = ['studio-client', 'founder-experience', 'creative-collaboration'] as const
export type ClientCategory = (typeof clientCategories)[number]

export interface ClientEntry {
  key: string
  name: string
  /** Stored for older entries only; no longer asked or shown (S01). */
  category?: ClientCategory
  logo: { src: string; width: number; height: number }
  /** One-colour silhouette of the logo (2026-11-28), when its background could be removed. */
  mark?: { src: string; width: number; height: number }
  /** Optional client website (C02b). */
  url?: string
  demo: boolean
}

/** Only approved, permission-documented quotes may be supplied (PRD 07). */
export interface Testimonial {
  key: string
  quote: string
  speaker: string
  attribution: string
}

export interface ClientsSectionContent {
  kicker: string
  heading: string
  intro: string
  /** The section is omitted when there are no entries. */
  clients: ClientEntry[]
  /** Optional block; omitted entirely when empty. */
  testimonials: Testimonial[]
}

/** PRD 09 price modes: a starting-from amount only when approved, else quote-only. */
export type PackagePrice =
  | { type: 'quote_only' }
  | { type: 'starting_from'; amount: number; currency: 'IDR'; period?: 'month' }

export interface PricingPreviewCard {
  key: 'monthly-retainer' | 'custom-projects'
  title: string
  summary: string
  /** Retainer service types or example project types (from PRD 05/09). */
  items: string[]
  price: PackagePrice
  ctaLabel: string
}

export interface PricingPreviewContent {
  kicker: string
  heading: string
  /** Shown for quote-only prices. */
  quoteOnlyLabel: string
  /** Template for approved starting prices, with `{price}`. */
  startingFromLabel: string
  perMonthLabel: string
  viewAllLabel: string
  cards: PricingPreviewCard[]
}

/** A published, human-reviewed article teaser (PRD 10). */
export interface ArticleTeaser {
  key: string
  slug: string
  title: string
  excerpt: string
  category: string
  cover: { src: string; alt: string; width: number; height: number }
  demo: boolean
}

export interface InsightsPreviewContent {
  kicker: string
  heading: string
  viewAllLabel: string
  readLabel: string
  /** Manually featured order: [main, supporting ×3]; up to four (Adi, 2026-11-25). */
  articles: ArticleTeaser[]
}

/** Homepage Contact CTA (PRD 11). */
export interface ContactCtaContent {
  kicker: string
  heading: string
  body: string
  /** Locale-relative path of the dedicated contact page. */
  primaryCta: HeroCta
  /** Present only when an approved WhatsApp number is configured (PRD 11). */
  whatsapp?: { label: string; href: string }
  /** Development/staging-only note naming contact methods still PENDING. */
  pendingNote?: string
}

export interface HomepageContentService {
  getContactCta(locale: ContentLocale): Promise<ContactCtaContent>
  getInsightsPreview(locale: ContentLocale): Promise<InsightsPreviewContent>
  getPricingPreview(locale: ContentLocale): Promise<PricingPreviewContent>
  getClientsSection(locale: ContentLocale): Promise<ClientsSectionContent>
  getStudioSection(locale: ContentLocale): Promise<StudioSectionContent>
  getSelectedWorks(locale: ContentLocale): Promise<SelectedWorksContent>
  getHeroSection(locale: ContentLocale): Promise<HeroSectionContent>
  getExpertiseSection(locale: ContentLocale): Promise<ExpertiseSectionContent>
  getProcessSection(locale: ContentLocale): Promise<ProcessSectionContent>
}
