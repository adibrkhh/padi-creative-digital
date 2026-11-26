import { describe, expect, it } from 'vitest'
import { mapProcess, mapServices, mapStudio } from '../../src/content/adapters/payload/homepage-mapping'
import { mapBranding, mapContacts, withContacts } from '../../src/content/adapters/payload/site-mapping'
import { expertiseSection, processSection, studioCopy } from '../../src/content/adapters/static/homepage'
import type { SiteFooterContent } from '../../src/content/contracts/site'

const image = (name: string) => ({ url: `/api/media/file/${name}`, mimeType: 'image/png', width: 400, height: 120, alt: { indonesia: `Alt ${name}`, english: `Alt EN ${name}` } })

describe('CMS site sections mapping (C02a)', () => {
  it('maps services, keeps the four pillars and falls back per empty field', () => {
    const mapped = mapServices({
      heading: 'Layanan dari CMS',
      kicker: '',
      marketing: { title: 'Pemasaran CMS', summary: '', items: [{ id: 'a', title: 'Iklan Meta CMS' }, { id: 'b', title: '  ' }] },
      branding: null,
    }, expertiseSection.id)
    expect(mapped.heading).toBe('Layanan dari CMS')
    expect(mapped.kicker).toBe(expertiseSection.id.kicker)
    expect(mapped.pillars.map((pillar) => pillar.key)).toEqual(expertiseSection.id.pillars.map((pillar) => pillar.key))
    expect(mapped.pillars[0].title).toBe('Pemasaran CMS')
    expect(mapped.pillars[0].summary).toBe(expertiseSection.id.pillars[0].summary)
    expect(mapped.pillars[0].services).toEqual([{ key: 'a', title: 'Iklan Meta CMS' }])
    expect(mapped.pillars[1]).toEqual(expertiseSection.id.pillars[1])
    expect(mapServices(null, expertiseSection.en)).toBe(expertiseSection.en)
  })

  it('maps the five process steps in their fixed order', () => {
    const mapped = mapProcess({ heading: 'Alur CMS', reviewRefine: { title: 'Evaluasi CMS', description: '' } }, processSection.id)
    expect(mapped.steps.map((step) => step.key)).toEqual(processSection.id.steps.map((step) => step.key))
    expect(mapped.steps[3].title).toBe('Evaluasi CMS')
    expect(mapped.steps[3].description).toBe(processSection.id.steps[3].description)
  })

  it('maps the studio and shows an uploaded portrait instead of the PENDING slot', () => {
    const fallback = { ...studioCopy.en, portrait: { kind: 'pending' as const, label: 'PENDING' } }
    const mapped = mapStudio({ intro1: 'Intro CMS', intro2: '', adi: { description: 'Adi CMS' }, portrait: image('portrait.png') }, 'en', fallback)
    expect(mapped.paragraphs).toEqual(['Intro CMS', studioCopy.en.paragraphs[1]])
    expect(mapped.people[0]).toMatchObject({ key: 'adi', name: 'Adi', description: 'Adi CMS' })
    expect(mapped.portrait).toEqual({ kind: 'image', src: '/api/media/file/portrait.png', alt: 'Alt EN portrait.png', width: 400, height: 120 })
    expect(mapStudio({}, 'en', fallback).portrait).toEqual(fallback.portrait)
  })

  it('maps logo, dark logo and favicon; a dark logo needs a main logo', () => {
    expect(mapBranding({ logo: image('logo.png'), logoDark: image('logo-dark.png'), favicon: image('icon.png'), logoSize: 'large' })).toEqual({
      logo: { src: '/api/media/file/logo.png', width: 400, height: 120 },
      logoSize: 'large',
      logoDark: { src: '/api/media/file/logo-dark.png', width: 400, height: 120 },
      favicon: { src: '/api/media/file/icon.png', width: 400, height: 120 },
    })
    expect(mapBranding({ logoDark: image('logo-dark.png') })).toEqual({})
    expect(mapBranding({ logo: image('logo.png'), logoSize: 'huge' }).logoSize).toBe('medium')
    expect(mapBranding(null)).toEqual({})
  })

  it('maps only valid contacts and replaces PENDING notes once filled', () => {
    const { contactMethods, socialAccounts } = mapContacts({
      email: 'halo@example.invalid',
      whatsapp: '+62 812-0000-0000',
      socials: [{ id: 's1', platform: 'instagram', url: 'https://instagram.com/example' }, { platform: 'x', url: 'http://insecure.example' }],
    })
    expect(contactMethods).toEqual([
      { key: 'email', label: 'Email', value: 'halo@example.invalid', href: 'mailto:halo@example.invalid' },
      { key: 'whatsapp', label: 'WhatsApp', value: '+62 812-0000-0000', href: 'https://wa.me/6281200000000' },
    ])
    expect(socialAccounts).toEqual([{ key: 's1', label: 'Instagram', href: 'https://instagram.com/example' }])
    const footer = { contactMethods: [], socialAccounts: [], pendingContact: ['Email — PENDING'], pendingSocial: ['Sosial — PENDING'] } as unknown as SiteFooterContent
    expect(withContacts(footer, { email: 'halo@example.invalid' })).toMatchObject({ pendingContact: [], pendingSocial: ['Sosial — PENDING'] })
    expect(withContacts(footer, null)).toEqual(footer)
  })
})

describe('CMS clients and testimonials mapping (C02b)', () => {
  it('maps clients with a valid category and logo, keeping only https links', async () => {
    const { mapClients } = await import('../../src/content/adapters/payload/homepage-mapping')
    expect(mapClients([
      { id: 1, name: 'Kopi Senja', category: 'studio-client', logo: image('kopi.png'), url: 'https://kopi.example' },
      { id: 2, name: 'Tanpa logo', category: 'studio-client', logo: null },
      { id: 3, name: 'Kategori salah', category: 'partner', logo: image('x.png') },
      { id: 4, name: 'Pengalaman', category: 'founder-experience', logo: image('exp.png'), url: 'http://insecure.example' },
    ])).toEqual([
      { key: '1', name: 'Kopi Senja', category: 'studio-client', logo: { src: '/api/media/file/kopi.png', width: 400, height: 120 }, url: 'https://kopi.example', demo: false },
      { key: '4', name: 'Pengalaman', category: 'founder-experience', logo: { src: '/api/media/file/exp.png', width: 400, height: 120 }, url: undefined, demo: false },
    ])
  })

  it('maps at most three complete testimonials', async () => {
    const { mapTestimonials } = await import('../../src/content/adapters/payload/homepage-mapping')
    const quote = (id: number, text: unknown) => ({ id, quote: text, speaker: 'Rina', attribution: 'Pemilik, Contoh' })
    expect(mapTestimonials([quote(1, 'Rapi.'), quote(2, ''), quote(3, 'Cepat.'), quote(4, 'Jelas.'), quote(5, 'Lagi.')]).map((item) => item.key)).toEqual(['1', '3', '4'])
  })
})

describe('CMS pricing preview from packages (C03a)', () => {
  it('lists published package names per card and shows the lowest approved price', async () => {
    const { mapPricingPreview } = await import('../../src/content/adapters/payload/homepage-mapping')
    const { staticHomepageContent } = await import('../../src/content/adapters/static/homepage')
    const base = await staticHomepageContent.getPricingPreview('id')
    const mapped = mapPricingPreview([
      { type: 'retainer', title: 'Pengelolaan Media Sosial', priceType: 'starting_from', amount: 3500000, period: 'month' },
      { type: 'retainer', title: 'Desain Kreatif', priceType: 'starting_from', amount: 2500000, period: 'month' },
      { type: 'retainer', title: 'Paket Kombinasi', priceType: 'quote_only', amount: 999 },
      { type: 'a-la-carte', title: 'Desain Logo', priceType: 'starting_from', amount: 100 },
    ], base)
    expect(mapped.cards[0].items).toEqual(['Pengelolaan Media Sosial', 'Desain Kreatif', 'Paket Kombinasi'])
    expect(mapped.cards[0].price).toEqual({ type: 'starting_from', amount: 2500000, currency: 'IDR', period: 'month' })
    // No project packages yet: the approved static card stays, price on request.
    expect(mapped.cards[1]).toEqual(base.cards[1])
    expect(mapPricingPreview([], base)).toBe(base)
  })

  it('never turns a price on request into a number', async () => {
    const { packagePrice } = await import('../../src/content/adapters/payload/homepage-mapping')
    expect(packagePrice({ priceType: 'quote_only', amount: 5000000 })).toEqual({ type: 'quote_only' })
    expect(packagePrice({ priceType: 'starting_from', amount: 0 })).toEqual({ type: 'quote_only' })
    expect(packagePrice({ priceType: 'starting_from', amount: 1500000.4 })).toEqual({ type: 'starting_from', amount: 1500000, currency: 'IDR' })
  })
})
