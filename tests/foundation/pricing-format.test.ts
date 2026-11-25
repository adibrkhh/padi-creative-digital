import { describe, expect, it } from 'vitest'
import { staticHomepageContent } from '../../src/content/adapters/static/homepage'
import { formatPackagePrice } from '../../src/lib/pricing/format'

const labels = { quoteOnlyLabel: 'Harga berdasarkan penawaran', startingFromLabel: 'Mulai dari {price}', perMonthLabel: '/bulan' }

describe('package price formatting (PRD 09)', () => {
  it('never renders a number for quote-only packages', () => {
    expect(formatPackagePrice({ type: 'quote_only' }, 'id', labels)).toBe('Harga berdasarkan penawaran')
  })

  it('formats an approved starting price in rupiah without decimals', () => {
    // Formatter check only; no approved amount exists in content.
    const label = formatPackagePrice({ type: 'starting_from', amount: 1500000, currency: 'IDR', period: 'month' }, 'id', labels)
    expect(label).toMatch(/^Mulai dari Rp\s?1\.500\.000\/bulan$/)
  })
})

describe('static homepage adapter — Pricing preview (PRD 09)', () => {
  it('shows Monthly Retainer and Custom Projects, both quote-only, with the PRD retainer types', async () => {
    const [id, en] = await Promise.all([
      staticHomepageContent.getPricingPreview('id'),
      staticHomepageContent.getPricingPreview('en'),
    ])
    for (const section of [id, en]) {
      expect(section.cards.map((card) => card.key)).toEqual(['monthly-retainer', 'custom-projects'])
      for (const card of section.cards) expect(card.price).toEqual({ type: 'quote_only' })
    }
    expect(en.cards[0].items).toEqual(['Social Media Management', 'Creative Design', 'Digital Marketing & Ads', 'Integrated Digital Support (custom combination)'])
    expect(JSON.stringify([id, en])).not.toMatch(/Rp|IDR|\$\s?\d|\d{3}\.\d{3}/)
  })
})
