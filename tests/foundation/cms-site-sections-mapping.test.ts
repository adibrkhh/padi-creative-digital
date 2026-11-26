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
