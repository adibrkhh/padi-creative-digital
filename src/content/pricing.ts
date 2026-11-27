import 'server-only'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { createPayloadPricingContent } from './adapters/payload/pricing'
import { staticPricingContent } from './adapters/static/pricing'
import type { ContentLocale } from './contracts/content-service'
import type { PricingContentService } from './contracts/pricing'
import { homepageContent } from './homepage'

// Single selection point for /pricing (P02): published packages from the CMS
// where the studio is switched on, otherwise none (no invented prices).
export const pricingContent: PricingContentService = isCmsEnabled()
  ? createPayloadPricingContent(staticPricingContent)
  : staticPricingContent

export interface PackageChoice {
  key: string
  label: string
}

/**
 * What a visitor can pick in the quotation form: the two general options from
 * the homepage cards (`monthly-retainer`, `custom-projects`) and every
 * published package. The server stores the label of a known key only.
 */
export async function packageChoices(locale: ContentLocale): Promise<PackageChoice[]> {
  const [preview, packages] = await Promise.all([homepageContent.getPricingPreview(locale), pricingContent.listPackages(locale)])
  return [
    ...preview.cards.map((card) => ({ key: card.key, label: card.title })),
    ...packages.map((entry) => ({ key: entry.key, label: entry.title })),
  ]
}
