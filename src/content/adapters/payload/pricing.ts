import 'server-only'
import type { ContentLocale } from '../../contracts/content-service'
import type { PricingContentService, PricingPackage } from '../../contracts/pricing'
import { publishedOrDraft } from './preview'
import { mapPackage } from './pricing-mapping'

// Payload adapter for /pricing (P02): published packages only (visitor
// access), no locale fallback, panel order. Cached with the homepage tag.

async function payload() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

const loadPackages = publishedOrDraft('cms-pricing-packages', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  // Preview (C04): the latest draft of every package.
  const result = await cms.find({ collection: 'packages', locale, fallbackLocale: false, draft, depth: 0, limit: 100, sort: '_order', overrideAccess: draft })
  return result.docs as unknown as Array<Record<string, unknown>>
})

export function createPayloadPricingContent(fallback: PricingContentService): PricingContentService {
  return {
    async listPackages(locale) {
      try {
        return (await loadPackages(locale)).map((doc) => mapPackage(doc)).filter((entry): entry is PricingPackage => Boolean(entry))
      } catch {
        return fallback.listPackages(locale)
      }
    },
  }
}
