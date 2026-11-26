import { describe, expect, it } from 'vitest'
import { servicePillarKeys } from '../../src/content/contracts/homepage'
import { composeWhatsApp, leadServiceKeys, looksAutomated, minimumFillMilliseconds, normalizeWhatsApp, validateLead } from '../../src/domain/crm/lead'

const valid = {
  source: 'contact',
  locale: 'id',
  name: 'Budi Uji',
  organization: '',
  whatsapp: '0812-3456-7890',
  email: '',
  services: ['website-development'],
  message: 'Butuh website toko online.',
  consent: true,
}

describe('F05 lead rules (PRD 13)', () => {
  it('normalizes Indonesian WhatsApp numbers to E.164', () => {
    for (const raw of ['0812-3456-7890', '081234567890', '6281234567890', '+62 812 3456 7890', '812 3456 7890']) {
      expect(normalizeWhatsApp(raw)).toBe('+6281234567890')
    }
    expect(normalizeWhatsApp('+44 20 7946 0958')).toBe('+442079460958')
    for (const raw of ['12', 'abc', '0812', '+0 812 3456 7890', '']) expect(normalizeWhatsApp(raw)).toBeNull()
  })

  it('joins the chosen country code and the typed number', () => {
    for (const typed of ['812 3456 7890', '0812-3456-7890', '62 812 3456 7890', '(0812) 3456 7890']) {
      expect(normalizeWhatsApp(composeWhatsApp('+62', typed))).toBe('+6281234567890')
    }
    expect(normalizeWhatsApp(composeWhatsApp('+60', '12-345 6789'))).toBe('+60123456789')
    expect(normalizeWhatsApp(composeWhatsApp('+65', '8123 4567'))).toBe('+6581234567')
    expect(composeWhatsApp('+62', '+44 20 7946 0958')).toBe('+44 20 7946 0958')
    expect(composeWhatsApp('+62', '   ')).toBe('')
    expect(normalizeWhatsApp(composeWhatsApp('+62', '12'))).toBeNull()
  })

  it('accepts a complete form and cleans it', () => {
    const result = validateLead({ ...valid, email: ' Budi@Example.COM ', services: ['website-development', 'website-development'] })
    expect(result).toEqual({
      ok: true,
      lead: { source: 'contact', locale: 'id', name: 'Budi Uji', organization: null, whatsapp: '+6281234567890', email: 'budi@example.com', services: ['website-development'], message: 'Butuh website toko online.' },
    })
  })

  it('names every missing or wrong field', () => {
    const result = validateLead({ source: 'contact', locale: 'id', name: '', organization: '', whatsapp: '', email: 'not-an-email', services: [], message: 'short', consent: false })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors).toMatchObject({ name: 'required', whatsapp: 'required', email: 'invalid', message: 'too-short', consent: 'required' })
  })

  it('rejects unknown services, a wrong source or locale, and oversized text', () => {
    const errors = (input: Record<string, unknown>) => (validateLead({ ...valid, ...input }) as { errors?: Record<string, string> }).errors
    expect(errors({ services: ['seo-hacking'] })).toMatchObject({ services: 'invalid' })
    expect(errors({ source: 'admin' })).toMatchObject({ form: 'invalid' })
    expect(errors({ locale: 'fr' })).toMatchObject({ form: 'invalid' })
    expect(errors({ message: 'x'.repeat(3001) })).toMatchObject({ message: 'too-long' })
    expect(errors({ whatsapp: '12345' })).toMatchObject({ whatsapp: 'too-short' })
  })

  it('treats a filled honeypot or an instant send as automated, but not a missing start time', () => {
    const now = 1_000_000
    expect(looksAutomated({ honeypot: 'http://spam', startedAt: 1, now })).toBe(true)
    expect(looksAutomated({ honeypot: '', startedAt: now - 500, now })).toBe(true)
    expect(looksAutomated({ honeypot: '', startedAt: now - minimumFillMilliseconds, now })).toBe(false)
    expect(looksAutomated({ honeypot: '', startedAt: '0', now })).toBe(false)
  })

  it('stores the same service keys as the homepage pillars', () => {
    expect([...leadServiceKeys]).toEqual([...servicePillarKeys])
  })
})
