import 'server-only'
import { unstable_cache } from 'next/cache'
import { homepageContentTag } from '../../cache-tags'
import type { HomepageContentService } from '../../contracts/homepage'
import type { SiteContentService } from '../../contracts/site'
import { mapBranding, withContacts } from './site-mapping'

// Payload adapter for site-wide content (C02a): logo, favicon, contact
// methods and social accounts from the published site settings; footer
// service names follow the CMS Services section. Falls back to the static
// adapter when the CMS is empty or unreachable. Payload loads lazily.

const loadSettings = unstable_cache(
  async () => {
    const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
    const cms = await getPayload({ config })
    const doc = (await cms.findGlobal({ slug: 'site-settings', draft: false, depth: 1, overrideAccess: true })) as unknown as Record<string, unknown>
    return doc?._status === 'published' ? doc : null
  },
  ['cms-site-settings'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

export function createPayloadSiteContent(fallback: SiteContentService, homepage: HomepageContentService): SiteContentService {
  return {
    async getFooter(locale) {
      const base = await fallback.getFooter(locale)
      try {
        const [settings, expertise] = await Promise.all([loadSettings(), homepage.getExpertiseSection(locale)])
        return { ...withContacts(base, settings), services: expertise.pillars.map(({ key, title }) => ({ key, title })) }
      } catch {
        return base
      }
    },
    async getBranding() {
      try {
        return mapBranding(await loadSettings())
      } catch {
        return fallback.getBranding()
      }
    },
  }
}
