import 'server-only'
import { unstable_cache } from 'next/cache'
import type { ContentLocale } from '../../contracts/content-service'
import type { HomepageContentService, SelectedWorksContent } from '../../contracts/homepage'
import { mapArticles, mapClients, mapPricingPreview, mapHero, mapProcess, mapProjects, mapServices, mapStudio, mapTestimonials } from './homepage-mapping'
import { homepageContentTag } from '../../cache-tags'

// Payload adapter for the homepage (C01/C02a/C02b/C03): Hero, Selected Works,
// Services, Process, Studio, Clients, Testimonials, pricing and Insights come from the CMS (published content only); everything else, and any section the CMS has
// not filled yet, keeps the static adapter. Mapping stays here so components
// never see Payload types (AGENTS rule 8).

async function payload() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

// Cached per locale; editors' changes refresh the tag (content-access hooks).
const loadHero = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    // Trusted server read of the published version only (drafts never reach
    // visitors). No locale fallback: an English field left empty uses the
    // approved English copy, never the Indonesian text.
    return (await cms.findGlobal({ slug: 'hero', locale, fallbackLocale: false, draft: false, depth: 1, overrideAccess: true })) as unknown as Record<string, unknown>
  },
  ['cms-hero'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

const loadFeaturedProjects = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    // No locale fallback: a project without an English title is left out of
    // /en instead of showing its Indonesian title there.
    const result = await cms.find({
      collection: 'projects',
      locale,
      fallbackLocale: false,
      draft: false,
      depth: 1,
      limit: 6,
      sort: 'order',
      where: { and: [{ featured: { equals: true } }, { _status: { equals: 'published' } }] },
      overrideAccess: false,
    })
    return result.docs as unknown as Array<Record<string, unknown>>
  },
  ['cms-featured-projects'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

// C02a sections: published version only; no locale fallback, so an empty
// English field falls back to the approved static English copy instead.
const loadSection = unstable_cache(
  async (slug: 'services' | 'process' | 'studio', locale: ContentLocale) => {
    const cms = await payload()
    const doc = (await cms.findGlobal({ slug, locale, fallbackLocale: false, draft: false, depth: 1, overrideAccess: true })) as unknown as Record<string, unknown>
    // A global that was never published has no status and no content.
    return doc?._status === 'published' ? doc : null
  },
  ['cms-section'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

// C02b: visitor access (overrideAccess false) returns published entries with
// approved permission only; the permission record itself is never read.
const loadClients = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    const [clients, testimonials] = await Promise.all([
      cms.find({ collection: 'clients', locale, draft: false, depth: 1, limit: 48, sort: '_order', overrideAccess: false }),
      cms.find({ collection: 'testimonials', locale, fallbackLocale: false, draft: false, depth: 0, limit: 3, sort: '_order', overrideAccess: false }),
    ])
    return { clients: clients.docs as unknown as Array<Record<string, unknown>>, testimonials: testimonials.docs as unknown as Array<Record<string, unknown>> }
  },
  ['cms-clients'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

// C03a: published packages (visitor access), no locale fallback so an
// untranslated package does not show Indonesian on /en.
const loadPackages = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    const result = await cms.find({ collection: 'packages', locale, fallbackLocale: false, draft: false, depth: 0, limit: 100, sort: '_order', overrideAccess: false })
    return result.docs as unknown as Array<Record<string, unknown>>
  },
  ['cms-packages'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

// C03b: published, featured articles (visitor access) in panel order; no
// locale fallback, and the mapping keeps only reviewed language versions.
const loadFeaturedArticles = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    const result = await cms.find({
      collection: 'articles',
      locale,
      fallbackLocale: false,
      draft: false,
      depth: 1,
      limit: 12,
      sort: '_order',
      where: { and: [{ featured: { equals: true } }, { _status: { equals: 'published' } }, { reviewed: { equals: true } }] },
      overrideAccess: false,
    })
    return result.docs as unknown as Array<Record<string, unknown>>
  },
  ['cms-featured-articles'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

/** CMS-backed homepage; falls back per section when the CMS is empty or unreachable. */
export function createPayloadHomepageContent(fallback: HomepageContentService): HomepageContentService {
  return {
    ...fallback,
    async getHeroSection(locale) {
      const labels = await fallback.getHeroSection(locale)
      try {
        return mapHero(await loadHero(locale), locale, labels) ?? labels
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
        const articles = mapArticles(await loadFeaturedArticles(locale), locale)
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
        const clients = mapClients(loaded.clients)
        // Approved CMS logos replace the development DEMO logos entirely.
        return { ...base, clients: clients.length ? clients : base.clients, testimonials: mapTestimonials(loaded.testimonials) }
      } catch {
        return base
      }
    },
    async getStudioSection(locale) {
      const base = await fallback.getStudioSection(locale)
      try {
        return mapStudio(await loadSection('studio', locale), locale, base)
      } catch {
        return base
      }
    },
  }
}
