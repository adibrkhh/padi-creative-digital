import 'server-only'
import type { ContentLocale } from '../../contracts/content-service'
import type { ClientEntry, HomepageContentService, SelectedWorksContent } from '../../contracts/homepage'
import type { LogoMediaRef } from '../../../server/media/logo-mark'
import { heroFromProjects, mapArticles, mapClients, mapPricingPreview, mapHero, mapProcess, mapProjects, mapServices, mapStudio, mapTestimonials } from './homepage-mapping'
import { isPayloadPreview, publishedOrDraft } from './preview'

// Payload adapter for the homepage (C01/C02a/C02b/C03): Hero, Selected Works,
// Services, Process, Studio, Clients, Testimonials, pricing and Insights come from the CMS (published content only); everything else, and any section the CMS has
// not filled yet, keeps the static adapter. Mapping stays here so components
// never see Payload types (AGENTS rule 8).

async function payload() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

// Client logos as one-colour silhouettes where possible (Adi, 2026-11-28).
async function withLogoMarks(clients: ClientEntry[], docs: Array<Record<string, unknown>>): Promise<ClientEntry[]> {
  const { logoMark, logoMarkVersion } = await import('../../../server/media/logo-mark')
  return Promise.all(
    clients.map(async (client) => {
      const media = docs.find((doc) => String(doc.id) === client.key)?.logo as LogoMediaRef | undefined
      if (!media || typeof media !== 'object') return client
      const mark = await logoMark(media)
      return mark ? { ...client, mark: { src: `/logo-mark/${media.id}?v=${logoMarkVersion(media)}`, width: mark.width, height: mark.height } } : client
    }),
  )
}

/**
 * The logo of a published client (for /logo-mark/<id>), visitor access only:
 * the logo of a draft or unknown client is never served.
 */
export async function findPublishedClientLogo(mediaId: number): Promise<LogoMediaRef | null> {
  const cms = await payload()
  const result = await cms.find({ collection: 'clients', draft: false, depth: 1, limit: 1, overrideAccess: false, where: { logo: { equals: mediaId } } })
  const logo = result.docs[0]?.logo as unknown
  return logo && typeof logo === 'object' ? (logo as LogoMediaRef) : null
}

// Published content through the shared cache (editors' changes refresh the
// tag), or the latest drafts for an authorized editor's preview (C04).
const loadHero = publishedOrDraft('cms-hero', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  // Trusted server read of the published version only (drafts reach only an
  // authorized preview). No locale fallback: an English field left empty
  // uses the approved English copy, never the Indonesian text.
  return (await cms.findGlobal({ slug: 'hero', locale, fallbackLocale: false, draft, depth: 1, overrideAccess: true })) as unknown as Record<string, unknown>
})

const loadFeaturedProjects = publishedOrDraft('cms-featured-projects', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  // English fields left empty fall back to the Indonesian text, so /en shows
  // the same featured projects as /id (Adi, 2026-12-12).
  const result = await cms.find({
    collection: 'projects',
    locale,
    fallbackLocale: 'id',
    draft,
    depth: 1,
    limit: 6,
    sort: 'order',
    where: draft ? { featured: { equals: true } } : { and: [{ featured: { equals: true } }, { _status: { equals: 'published' } }] },
    overrideAccess: draft,
  })
  return result.docs as unknown as Array<Record<string, unknown>>
})

// C02a sections: published version only (or the latest draft in preview); no
// locale fallback, so an empty English field falls back to the approved
// static English copy instead.
const loadSection = publishedOrDraft('cms-section', async (draft, slug: 'services' | 'process' | 'studio', locale: ContentLocale) => {
  const cms = await payload()
  const doc = (await cms.findGlobal({ slug, locale, fallbackLocale: false, draft, depth: 1, overrideAccess: true })) as unknown as Record<string, unknown>
  // A global that was never saved has no status and no content.
  return doc?._status === 'published' || (draft && doc?._status === 'draft') ? doc : null
})

// C02b: visitor access (overrideAccess false) returns published entries with
// approved permission only; the permission record itself is never read.
// Not previewed: an entry must be approved and published to appear at all.
const loadClients = publishedOrDraft('cms-clients', async (_draft, locale: ContentLocale) => {
  const cms = await payload()
  const [clients, testimonials] = await Promise.all([
    cms.find({ collection: 'clients', locale, draft: false, depth: 1, limit: 48, sort: '_order', overrideAccess: false }),
    cms.find({ collection: 'testimonials', locale, fallbackLocale: false, draft: false, depth: 0, limit: 3, sort: '_order', overrideAccess: false }),
  ])
  return { clients: clients.docs as unknown as Array<Record<string, unknown>>, testimonials: testimonials.docs as unknown as Array<Record<string, unknown>> }
})

// C03a: published packages (visitor access), or every package's latest draft
// in preview; no locale fallback so an untranslated package does not show
// Indonesian on /en.
const loadPackages = publishedOrDraft('cms-packages', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  const result = await cms.find({ collection: 'packages', locale, fallbackLocale: false, draft, depth: 0, limit: 100, sort: '_order', overrideAccess: draft })
  return result.docs as unknown as Array<Record<string, unknown>>
})

// C03b: published, featured articles (visitor access) in panel order; no
// locale fallback, and the mapping keeps only reviewed language versions
// (in preview also unreviewed drafts, so they can be reviewed in place).
const loadFeaturedArticles = publishedOrDraft('cms-featured-articles', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  const result = await cms.find({
    collection: 'articles',
    locale,
    fallbackLocale: false,
    draft,
    depth: 1,
    limit: 12,
    sort: '_order',
    where: draft ? { featured: { equals: true } } : { and: [{ featured: { equals: true } }, { _status: { equals: 'published' } }, { reviewed: { equals: true } }] },
    overrideAccess: draft,
  })
  return result.docs as unknown as Array<Record<string, unknown>>
})

/** CMS-backed homepage; falls back per section when the CMS is empty or unreachable. */
export function createPayloadHomepageContent(fallback: HomepageContentService): HomepageContentService {
  return {
    ...fallback,
    async getHeroSection(locale) {
      const labels = await fallback.getHeroSection(locale)
      try {
        const hero = mapHero(await loadHero(locale), locale, labels) ?? { ...labels }
        // S01 (Adi, 2026-11-30): an empty (or DEMO) hero gallery shows the
        // poster images of the first three featured projects (no second upload).
        if (hero.media.every((item) => item.demo)) {
          const projects = heroFromProjects(mapProjects(await loadFeaturedProjects(locale), locale))
          if (projects.length) hero.media = projects
        }
        return hero
      } catch {
        return labels
      }
    },
    async getSelectedWorks(locale): Promise<SelectedWorksContent> {
      const base = await fallback.getSelectedWorks(locale)
      try {
        const projects = mapProjects(await loadFeaturedProjects(locale), locale)
        return projects.length ? { ...base, projects } : base
      } catch {
        return base
      }
    },
    async getExpertiseSection(locale) {
      const base = await fallback.getExpertiseSection(locale)
      try {
        return mapServices(await loadSection('services', locale), base)
      } catch {
        return base
      }
    },
    async getProcessSection(locale) {
      const base = await fallback.getProcessSection(locale)
      try {
        return mapProcess(await loadSection('process', locale), base)
      } catch {
        return base
      }
    },
    async getInsightsPreview(locale) {
      const base = await fallback.getInsightsPreview(locale)
      try {
        // Reviewed CMS articles replace the development DEMO articles entirely.
        const articles = mapArticles(await loadFeaturedArticles(locale), locale, { requireReviewed: !(await isPayloadPreview()) })
        return articles.length ? { ...base, articles } : base
      } catch {
        return base
      }
    },
    async getPricingPreview(locale) {
      const base = await fallback.getPricingPreview(locale)
      try {
        return mapPricingPreview(await loadPackages(locale), base)
      } catch {
        return base
      }
    },
    async getClientsSection(locale) {
      const base = await fallback.getClientsSection(locale)
      try {
        const loaded = await loadClients(locale)
        const clients = await withLogoMarks(mapClients(loaded.clients), loaded.clients)
        // Approved CMS logos replace the development DEMO logos entirely.
        return { ...base, clients: clients.length ? clients : base.clients, testimonials: mapTestimonials(loaded.testimonials) }
      } catch {
        return base
      }
    },
    async getStudioSection(locale) {
      const base = await fallback.getStudioSection(locale)
      try {
        // English rows without a bio fall back to the Indonesian one.
        const [doc, source] = await Promise.all([loadSection('studio', locale), locale === 'en' ? loadSection('studio', 'id') : null])
        return mapStudio(doc, locale, base, source)
      } catch {
        return base
      }
    },
  }
}
