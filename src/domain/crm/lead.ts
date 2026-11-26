// CRM lead intake rules (F05, PRD 13/15). Pure functions shared by the
// contact page now and the pricing quotation later (P02), so both forms feed
// one pipeline. No framework or database imports: easy to test and to reuse
// if the CMS is replaced.
import { z } from 'zod'

export const leadSources = ['contact', 'pricing'] as const
export type LeadSource = (typeof leadSources)[number]

export const leadStatuses = ['new', 'contacted', 'in_discussion', 'proposal_sent', 'won', 'lost'] as const
export type LeadStatus = (typeof leadStatuses)[number]

/** The four approved service pillars (PRD 05), as stored on a lead. */
export const leadServiceKeys = ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media'] as const
export type LeadServiceKey = (typeof leadServiceKeys)[number]

/** Version of the consent sentence shown next to the checkbox (stored with the lead). */
export const consentTextVersion = 'contact-2026-11-26'

/** Bots fill forms in under a couple of seconds; people do not. */
export const minimumFillMilliseconds = 3000

export type LeadFieldError = 'required' | 'too-long' | 'too-short' | 'invalid'

export interface LeadInput {
  source: LeadSource
  locale: 'id' | 'en'
  name: string
  organization: string | null
  whatsapp: string
  email: string | null
  services: LeadServiceKey[]
  message: string
}

/**
 * Indonesian WhatsApp numbers in any common spelling (0812…, 62812…,
 * +62 812-…) become E.164 (+62812…). Other countries keep their +code.
 * Returns null when the result cannot be a phone number.
 */
export function normalizeWhatsApp(raw: string): string | null {
  const trimmed = raw.trim()
  const digits = trimmed.replace(/[^\d]/g, '')
  let e164: string
  if (trimmed.startsWith('+')) e164 = `+${digits}`
  else if (digits.startsWith('62')) e164 = `+${digits}`
  else if (digits.startsWith('0')) e164 = `+62${digits.slice(1)}`
  else if (digits.startsWith('8')) e164 = `+62${digits}`
  else return null
  return /^\+[1-9]\d{8,14}$/.test(e164) ? e164 : null
}

const text = (max: number) => z.string().trim().max(max)

const rawLeadSchema = z.object({
  source: z.enum(leadSources),
  locale: z.enum(['id', 'en']),
  name: text(120).min(2),
  organization: text(160),
  whatsapp: text(32).min(6),
  email: text(254),
  services: z.array(z.enum(leadServiceKeys)).max(leadServiceKeys.length),
  message: text(3000).min(10),
  consent: z.literal(true),
})

export type LeadValidation =
  | { ok: true; lead: LeadInput }
  | { ok: false; errors: Partial<Record<'name' | 'organization' | 'whatsapp' | 'email' | 'services' | 'message' | 'consent' | 'form', LeadFieldError>> }

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Validates and normalizes a submitted form. Never trusts the browser. */
export function validateLead(input: Record<string, unknown>): LeadValidation {
  const parsed = rawLeadSchema.safeParse(input)
  const errors: Extract<LeadValidation, { ok: false }>['errors'] = {}
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const path = String(issue.path[0] ?? 'form')
      // A wrong source or locale is a broken form, not a visitor mistake.
      if (path === 'source' || path === 'locale') {
        errors.form = 'invalid'
        continue
      }
      const field = path as keyof typeof errors
      if (errors[field]) continue
      const value = typeof input[field] === 'string' ? (input[field] as string).trim() : input[field]
      const empty = value === '' || value === undefined
      if (field === 'consent') errors.consent = 'required'
      else if (issue.code === 'too_small') errors[field] = empty ? 'required' : 'too-short'
      else if (issue.code === 'too_big') errors[field] = 'too-long'
      else errors[field] = empty ? 'required' : 'invalid'
    }
  }
  const data = parsed.success ? parsed.data : null
  const whatsapp = typeof input.whatsapp === 'string' ? normalizeWhatsApp(input.whatsapp) : null
  if (!errors.whatsapp && !whatsapp) errors.whatsapp = typeof input.whatsapp === 'string' && input.whatsapp.trim() ? 'invalid' : 'required'
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!errors.email && email && !emailPattern.test(email)) errors.email = 'invalid'
  if (!data || Object.keys(errors).length) return { ok: false, errors }
  return {
    ok: true,
    lead: {
      source: data.source,
      locale: data.locale,
      name: data.name,
      organization: data.organization || null,
      whatsapp: whatsapp!,
      email: email || null,
      services: [...new Set(data.services)],
      message: data.message,
    },
  }
}

/**
 * Honeypot filled, or sent faster than a person can type: treat as spam
 * (answer like success, save nothing). Without JavaScript the start time is
 * missing (0); then only the honeypot and the rate limit apply, so the form
 * still works for those visitors.
 */
export function looksAutomated({ honeypot, startedAt, now }: { honeypot: unknown; startedAt: unknown; now: number }): boolean {
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return true
  const started = Number(startedAt)
  if (!Number.isFinite(started) || started <= 0) return false
  return now - started < minimumFillMilliseconds
}
