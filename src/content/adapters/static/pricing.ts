import type { PricingContentService } from '../../contracts/pricing'

// Static pricing (P02): no packages. Prices and package details are business
// decisions (AGENTS rule 4), so nothing is invented: the page shows the
// approved retainer and project lists from the homepage preview as
// price-on-request entries until packages are published in the studio.
export const staticPricingContent: PricingContentService = {
  async listPackages() {
    return []
  },
}
