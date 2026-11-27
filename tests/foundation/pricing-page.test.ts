import { describe, expect, it } from 'vitest'
import { mapPackage } from '../../src/content/adapters/payload/pricing-mapping'
import { validateLead } from '../../src/domain/crm/lead'
import { formatPackagePrice } from '../../src/lib/pricing/format'

const doc = (extra: Record<string, unknown> = {}) => ({
  id: 9,
  title: 'Pengelolaan Media Sosial',
  summary: 'Konten rutin setiap bulan.',
  type: 'retainer',
  pillar: 'content-social-media',
  priceType: 'quote_only',
  inclusions: [{ title: '12 unggahan' }, { title: ' ' }],
  exclusions: [{ title: 'Biaya iklan' }],
  addOns: [],
  terms: 'Minimal 3 bulan.',
  ...extra,
})

describe('Pricing page (P02)', () => {
  it('maps a published package with its details and never invents a price', () => {
    expect(mapPackage(doc())).toEqual({
      key: '9', type: 'retainer', title: 'Pengelolaan Media Sosial', summary: 'Konten rutin setiap bulan.', price: { type: 'quote_only' },
      pillar: 'content-social-media', inclusions: ['12 unggahan'], exclusions: ['Biaya iklan'], addOns: [], terms: 'Minimal 3 bulan.',
    })
    // A starting price needs an approved amount; otherwise it stays on request.
    expect(mapPackage(doc({ priceType: 'starting_from', amount: null }))?.price).toEqual({ type: 'quote_only' })
    expect(mapPackage(doc({ priceType: 'starting_from', amount: 2500000, period: 'month' }))?.price).toEqual({ type: 'starting_from', amount: 2500000, currency: 'IDR', period: 'month' })
    // No English name or summary: not shown on /en; unknown types are skipped.
    expect(mapPackage(doc({ title: '' }))).toBeNull()
    expect(mapPackage(doc({ type: 'bogus' }))).toBeNull()
    expect(mapPackage(doc({ pillar: 'bogus' }))?.pillar).toBeUndefined()
  })

  it('formats approved prices in rupiah and quote-only without a number', () => {
    const labels = { quoteOnlyLabel: 'Harga berdasarkan penawaran', startingFromLabel: 'Mulai dari {price}', perMonthLabel: '/bulan' }
    expect(formatPackagePrice({ type: 'quote_only' }, 'id', labels)).toBe('Harga berdasarkan penawaran')
    expect(formatPackagePrice({ type: 'starting_from', amount: 2500000, currency: 'IDR', period: 'month' }, 'id', labels)).toMatch(/^Mulai dari Rp\s?2\.500\.000\/bulan$/)
  })

  it('accepts a quotation lead with the package name resolved on the server', () => {
    const base = { locale: 'id', name: 'Budi Uji', organization: '', whatsapp: '+6281273914826', email: '', services: ['creative-branding'], message: '', consent: true }
    expect(validateLead({ ...base, source: 'pricing', package: 'Layanan Bulanan (Retainer)' })).toMatchObject({ ok: true, lead: { source: 'pricing', package: 'Layanan Bulanan (Retainer)' } })
    expect(validateLead({ ...base, source: 'contact' })).toMatchObject({ ok: true, lead: { source: 'contact', package: null } })
    expect(validateLead({ ...base, source: 'pricing', package: 'x'.repeat(161) })).toMatchObject({ ok: false })
  })
})
