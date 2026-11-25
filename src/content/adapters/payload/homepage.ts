import 'server-only'
import { unstable_cache } from 'next/cache'
import type { ContentLocale } from '../../contracts/content-service'
import type { HomepageContentService, SelectedWorksContent } from '../../contracts/homepage'
import { mapHero, mapProjects } from './homepage-mapping'
import { homepageContentTag } from '../../cache-tags'

// Payload adapter for the homepage (C01): Hero and Selected Works come from the
// CMS (published content only); everything else, and any section the CMS has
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
    // Trusted server read of the published version only (drafts never reach visitors).
    return (await cms.findGlobal({ slug: 'hero', locale, draft: false, depth: 1, overrideAccess: true })) as unknown as Record<string, unknown>
  },
  ['cms-hero'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

const loadFeaturedProjects = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    const result = await cms.find({
      collection: 'projects',
      locale,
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
  }
}
