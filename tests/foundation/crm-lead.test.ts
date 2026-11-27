import { describe, expect, it } from 'vitest'
import { servicePillarKeys } from '../../src/content/contracts/homepage'
import { cleanNationalNumber, composeWhatsApp, leadServiceKeys, looksAutomated, minimumFillMilliseconds, normalizeWhatsApp, suggestEmail, validateLead, whatsappLooksWrong } from '../../src/domain/crm/lead'

const valid = {
  source: 'contact',
  locale: 'id',
  name: 'Budi Uji',
  organization: '',
  whatsapp: '0812-7391-4826',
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
    for (const typed of ['812 7391 4826', '0812-7391-4826', '62 812 7391 4826', '(0812) 7391 4826', '+62 812 7391 4826']) {
      expect(normalizeWhatsApp(composeWhatsApp('+62', typed))).toBe('+6281273914826')
    }
    expect(normalizeWhatsApp(composeWhatsApp('+60', '12-345 6789'))).toBe('+60123456789')
    expect(normalizeWhatsApp(composeWhatsApp('+65', '8123 4567'))).toBe('+6581234567')
    expect(composeWhatsApp('+62', '   ')).toBe('')
    expect(normalizeWhatsApp(composeWhatsApp('+62', '12'))).toBeNull()
  })

  it('accepts a complete form and cleans it', () => {
    const result = validateLead({ ...valid, email: ' Budi@Example.COM ', services: ['website-development', 'website-development'] })
    expect(result).toEqual({
      ok: true,
      lead: { source: 'contact', locale: 'id', name: 'Budi Uji', organization: null, whatsapp: '+6281273914826', email: 'budi@example.com', services: ['website-development'], message: 'Butuh website toko online.', package: null },
    })
  })

  it('names every missing or wrong field', () => {
    const result = validateLead({ source: 'contact', locale: 'id', name: '', organization: '', whatsapp: '', email: 'not-an-email', services: [], message: 'short', consent: false })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors).toMatchObject({ name: 'required', whatsapp: 'required', email: 'invalid', services: 'required', consent: 'required' })
  })

  it('rejects unknown services, a wrong source or locale, and oversized text', () => {
    const errors = (input: Record<string, unknown>) => (validateLead({ ...valid, ...input }) as { errors?: Record<string, string> }).errors
    expect(errors({ services: ['seo-hacking'] })).toMatchObject({ services: 'invalid' })
    expect(errors({ source: 'admin' })).toMatchObject({ form: 'invalid' })
    expect(errors({ locale: 'fr' })).toMatchObject({ form: 'invalid' })
    expect(errors({ message: 'x'.repeat(3001) })).toMatchObject({ message: 'too-long' })
    expect(errors({ email: 'budi@gmail,com' })).toMatchObject({ email: 'invalid' })
    expect(errors({ email: 'budi@@gmail.com' })).toMatchObject({ email: 'invalid' })
    expect(errors({ whatsapp: '12345' })).toMatchObject({ whatsapp: 'too-short' })
  })

  it('needs a service; the story is optional unless only "Lainnya" is ticked', () => {
    expect(validateLead({ ...valid, message: '' })).toMatchObject({ ok: true, lead: { message: null } })
    expect((validateLead({ ...valid, services: ['other'], message: '' }) as { errors?: object }).errors).toMatchObject({ message: 'required' })
    expect((validateLead({ ...valid, services: ['other'], message: 'Aplikasi' }) as { errors?: object }).errors).toMatchObject({ message: 'too-short' })
    expect(validateLead({ ...valid, services: ['other'], message: 'Butuh aplikasi kasir.' }).ok).toBe(true)
    expect(validateLead({ ...valid, services: ['other', 'creative-branding'], message: '' }).ok).toBe(true)
  })

  it('refuses made-up or wrong WhatsApp numbers', () => {
    for (const e164 of ['+6281234567890', '+6288888888888', '+62212345678', '+62812']) expect(whatsappLooksWrong(e164)).toBe(true)
    for (const e164 of ['+6281273914826', '+6585123476', '+60173958264']) expect(whatsappLooksWrong(e164)).toBe(false)
    expect((validateLead({ ...valid, whatsapp: '0812-3456-7890' }) as { errors?: object }).errors).toMatchObject({ whatsapp: 'invalid' })
  })

  it('keeps the country code out of the number box, saying why', () => {
    expect(cleanNationalNumber('+62', '+62 812 7391')).toEqual({ value: '812 7391', removed: 'country-code' })
    expect(cleanNationalNumber('+62', '0812 7391')).toEqual({ value: '812 7391', removed: 'leading-zero' })
    expect(cleanNationalNumber('+62', '+812')).toEqual({ value: '812', removed: 'plus' })
    expect(cleanNationalNumber('+62', '812 7391')).toEqual({ value: '812 7391', removed: null })
    expect(cleanNationalNumber('+62', '62')).toEqual({ value: '62', removed: null })
  })

  it('suggests a fix for common email typos', () => {
    expect(suggestEmail('budi@gnail.com')).toBe('budi@gmail.com')
    expect(suggestEmail('budi@gmail,com')).toBe('budi@gmail.com')
    expect(suggestEmail('budi@gmail.con')).toBe('budi@gmail.com')
    expect(suggestEmail('budi@gmailcom')).toBe('budi@gmail.com')
    expect(suggestEmail('budi@yahoo.co.di')).toBe('budi@yahoo.co.id')
    expect(suggestEmail('budi@hotmial.com')).toBe('budi@hotmail.com')
    expect(suggestEmail('budi@outlok.com')).toBe('budi@outlook.com')
    expect(suggestEmail('budi@gmail.com')).toBeNull()
    expect(suggestEmail('budi@padicreative.id')).toBeNull()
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
