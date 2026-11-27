'use server'

import { createHash, randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { composeWhatsApp, looksAutomated, validateLead, type LeadValidation } from '@/domain/crm/lead'
import { defaultDialCountry, findDialCountry } from '@/lib/phone/countries'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { packageChoices } from '@/content/pricing'
import { submitLead, type IntakePool } from './intake'

/** What the visitor typed, returned so a failed send never empties the form. */
export interface ContactFormValues {
  name: string
  organization: string
  /** ISO code of the chosen calling-code country, e.g. ID. */
  whatsappCountry: string
  whatsapp: string
  email: string
  services: string[]
  message: string
  /** P02: key of the package chosen in the quotation form ('' for none). */
  package: string
  consent: boolean
}

export type ContactFormState =
  | { status: 'idle' }
  | { status: 'sent' }
  | { status: 'invalid'; errors: Extract<LeadValidation, { ok: false }>['errors']; values: ContactFormValues; attempt: number }
  | { status: 'rate-limited' | 'unavailable' | 'failed'; values: ContactFormValues; attempt: number }

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Salted hash of the network address: enough to rate-limit, not to identify. */
async function clientHash(): Promise<string> {
  const list = await headers()
  const address = list.get('x-forwarded-for')?.split(',')[0]?.trim() || list.get('x-real-ip') || 'unknown'
  return createHash('sha256').update(`${process.env.PAYLOAD_SECRET ?? ''}:crm-intake:${address}`).digest('hex')
}

// P04 contact form. Server-side validation always; success is shown only
// after the lead and its event are saved (PRD 13). Spam gets a quiet "sent"
// with nothing saved; no personal data is ever logged.
export async function submitContactForm(_previous: ContactFormState, form: FormData): Promise<ContactFormState> {
  const field = (name: string) => String(form.get(name) ?? '').slice(0, 4000)
  const values: ContactFormValues = {
    name: field('name'),
    organization: field('organization'),
    whatsappCountry: (findDialCountry(form.get('whatsappCountry')) ?? defaultDialCountry).iso,
    whatsapp: field('whatsapp'),
    email: field('email'),
    services: form.getAll('services').map(String).slice(0, 8),
    message: field('message'),
    package: field('package').slice(0, 64),
    consent: form.get('consent') === 'yes',
  }
  const attempt = Date.now()
  const dial = (findDialCountry(values.whatsappCountry) ?? defaultDialCountry).dial
  // P02: the same form on /pricing is a quotation request. Its package is
  // stored by name, looked up on the server from a known key only.
  const source = form.get('source') === 'pricing' ? 'pricing' : 'contact'
  const locale = form.get('locale') === 'en' ? 'en' : 'id'
  const chosenPackage = source === 'pricing' && values.package ? (await packageChoices(locale)).find((choice) => choice.key === values.package)?.label : undefined
  const validation = validateLead({ ...values, whatsapp: composeWhatsApp(dial, values.whatsapp), source, locale: form.get('locale'), package: chosenPackage ?? '' })
  if (!validation.ok) return { status: 'invalid', errors: validation.errors, values, attempt }
  // Checked after validation, so a person who presses Send early still sees
  // what is missing instead of a false "sent".
  if (looksAutomated({ honeypot: form.get('website'), startedAt: form.get('startedAt'), now: Date.now() })) return { status: 'sent' }
  if (!isCmsEnabled()) return { status: 'unavailable', values, attempt }

  const key = String(form.get('idempotencyKey') ?? '')
  try {
    const { studioPayload } = await import('@/server/studio/runtime')
    const pool = ((await studioPayload()).db as unknown as { pool?: IntakePool }).pool
    if (!pool) return { status: 'unavailable', values, attempt }
    const result = await submitLead(pool, validation.lead, { clientHash: await clientHash(), idempotencyKey: uuidPattern.test(key) ? key : randomUUID() })
    return result.ok ? { status: 'sent' } : { status: 'rate-limited', values, attempt }
  } catch (error) {
    console.error('crm intake failed', (error as { code?: string })?.code ?? 'unknown')
    return { status: 'failed', values, attempt }
  }
}
