// CRM lead intake rules (F05, PRD 13/15). Pure functions shared by the
// contact page and the pricing quotation (P02), so both forms feed
// one pipeline. No framework or database imports: easy to test and to reuse
// if the CMS is replaced.
import { z } from 'zod'
import { emailFormatOk } from './email'
import { normalizeWhatsApp, whatsappLooksWrong } from './phone'

export { cleanNationalNumber, composeWhatsApp, normalizeWhatsApp, whatsappLooksWrong } from './phone'
export { emailFormatOk, suggestEmail } from './email'

export const leadSources = ['contact', 'pricing'] as const
export type LeadSource = (typeof leadSources)[number]

export const leadStatuses = ['new', 'contacted', 'in_discussion', 'proposal_sent', 'won', 'lost'] as const
export type LeadStatus = (typeof leadStatuses)[number]

/** O01: how urgent a lead is for the team (PRD 13). */
export const leadPriorities = ['high', 'normal', 'low'] as const
export type LeadPriority = (typeof leadPriorities)[number]

/** The four approved service pillars (PRD 05), as stored on a lead. */
export const leadServiceKeys = ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media'] as const
export type LeadServiceKey = (typeof leadServiceKeys)[number]

/** What a visitor can tick: the four pillars, or "Lainnya" for anything else. */
export const leadServiceChoices = [...leadServiceKeys, 'other'] as const
export type LeadServiceChoice = (typeof leadServiceChoices)[number]

/**
 * The story is optional once a listed service is ticked; with only
 * "Lainnya" it is the one way to know what is needed, so it is required.
 */
export const messageRequired = (services: readonly string[]) => services.length > 0 && services.every((service) => service === 'other')

/** Shortest story accepted when it is required ("Butuh logo baru" is 15). */
export const minimumMessageLength = 10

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
  services: LeadServiceChoice[]
  /** Optional once a listed service is chosen (null when left empty). */
  message: string | null
  /** P02: package chosen on /pricing (its name, resolved on the server), or null. */
  package: string | null
}

const text = (max: number) => z.string().trim().max(max)

const rawLeadSchema = z.object({
  source: z.enum(leadSources),
  locale: z.enum(['id', 'en']),
  name: text(120).min(2),
  organization: text(160),
  whatsapp: text(32).min(6),
  email: text(254),
  services: z.array(z.enum(leadServiceChoices)).min(1).max(leadServiceChoices.length),
  message: text(3000),
  package: text(160).optional(),
  consent: z.literal(true),
})

export type LeadValidation =
  | { ok: true; lead: LeadInput }
  | { ok: false; errors: Partial<Record<'name' | 'organization' | 'whatsapp' | 'email' | 'services' | 'message' | 'consent' | 'form', LeadFieldError>> }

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
      const empty = value === '' || value === undefined || (Array.isArray(value) && value.length === 0)
      if (field === 'consent') errors.consent = 'required'
      else if (issue.code === 'too_small') errors[field] = empty ? 'required' : 'too-short'
      else if (issue.code === 'too_big') errors[field] = 'too-long'
      else errors[field] = empty ? 'required' : 'invalid'
    }
  }
  const data = parsed.success ? parsed.data : null
  const normalized = typeof input.whatsapp === 'string' ? normalizeWhatsApp(input.whatsapp) : null
  const whatsapp = normalized && !whatsappLooksWrong(normalized) ? normalized : null
  if (!errors.whatsapp && !whatsapp) errors.whatsapp = typeof input.whatsapp === 'string' && input.whatsapp.trim() ? 'invalid' : 'required'
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!errors.email && email && !emailFormatOk(email)) errors.email = 'invalid'
  // The story: required only when nothing but "Lainnya" is ticked.
  if (data && !errors.message) {
    const story = data.message
    if (messageRequired(data.services) && !story) errors.message = 'required'
    else if (messageRequired(data.services) && story.length < minimumMessageLength) errors.message = 'too-short'
  }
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
      message: data.message || null,
      package: data.package || null,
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
