'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState } from 'react'
import { emailFormatOk, suggestEmail } from '@/domain/crm/email'
import { cleanNationalNumber, composeWhatsApp, normalizeWhatsApp, whatsappLooksWrong } from '@/domain/crm/phone'
import { submitContactForm, type ContactFormState, type ContactFormValues } from '@/server/crm/contact-action'
import { contactCopy } from '@/lib/i18n/contact'
import type { Locale } from '@/lib/i18n/locales'
import { defaultDialCountry, dialCountries, findDialCountry } from '@/lib/phone/countries'

type FieldName = 'name' | 'organization' | 'whatsapp' | 'email' | 'services' | 'message' | 'consent'
type FieldError = 'required' | 'too-long' | 'too-short' | 'invalid' | 'typo'
type Errors = Partial<Record<FieldName | 'form', FieldError>>

export interface ContactServiceOption {
  key: string
  title: string
}

const initialState: ContactFormState = { status: 'idle' }

/** The story is required only when nothing but "Lainnya" is ticked (same rule as the server). */
const storyRequired = (services: readonly string[]) => services.length > 0 && services.every((service) => service === 'other')

/** The same rules as the server, for instant feedback (the server still decides). */
function checkField(field: FieldName, form: HTMLFormElement): FieldError | undefined {
  const value = (name: string) => String(new FormData(form).get(name) ?? '').trim()
  switch (field) {
    case 'name': {
      const name = value('name')
      return !name ? 'required' : name.length < 2 ? 'too-short' : undefined
    }
    case 'whatsapp': {
      const typed = value('whatsapp')
      if (!typed) return 'required'
      const dial = (findDialCountry(value('whatsappCountry')) ?? defaultDialCountry).dial
      const number = normalizeWhatsApp(composeWhatsApp(dial, typed))
      return number && !whatsappLooksWrong(number) ? undefined : 'invalid'
    }
    case 'email': {
      const email = value('email')
      if (!email) return undefined
      if (!emailFormatOk(email)) return 'invalid'
      // A likely slip (gnail.com, yahoo.con) until the visitor confirms it.
      return suggestEmail(email) && form.dataset.emailConfirmed !== email.toLowerCase() ? 'typo' : undefined
    }
    case 'services':
      return new FormData(form).getAll('services').length ? undefined : 'required'
    case 'message': {
      const message = value('message')
      if (!storyRequired(new FormData(form).getAll('services').map(String))) return undefined
      return !message ? 'required' : message.length < 10 ? 'too-short' : undefined
    }
    case 'consent':
      return new FormData(form).get('consent') === 'yes' ? undefined : 'required'
    default:
      return undefined
  }
}

const checkedFields: FieldName[] = ['name', 'whatsapp', 'email', 'services', 'message', 'consent']

/** "+62 812 3456 7890" for the preview under the number. */
function spaced(e164: string, dial: string): string {
  const rest = e164.slice(dial.length)
  return `${dial} ${rest.replace(/(\d{3})(\d{0,4})(\d*)/, (_, a: string, b: string, c: string) => [a, b, c].filter(Boolean).join(' '))}`
}

// P04 lead form. Works as a plain form; with JavaScript it checks each field
// as the visitor leaves it (and everything before sending), keeps what was
// typed, prevents double sends (one idempotency key per form) and moves focus
// to the first problem or to the thank-you message.
/** P02: the same form on /pricing, sent as a quotation with a chosen package. */
export interface QuotationOptions {
  packages: Array<{ key: string; label: string }>
  /** Package picked on a card (`?package=`), if any. */
  selected?: string
  /** Services ticked to start with (the chosen package's pillar). */
  defaultServices?: string[]
}

export function ContactForm({ locale, services, quotation }: { locale: Locale; services: ContactServiceOption[]; quotation?: QuotationOptions }) {
  const text = contactCopy[locale]
  const [state, action, pending] = useActionState(submitContactForm, initialState)
  const doneRef = useRef<HTMLDivElement>(null)
  // When the visitor opened the form, and one key for every retry of this
  // form (a double click or a retry after an error never saves twice). Kept
  // here, above the per-attempt remount; "send another" reloads the page.
  const session = useRef({ startedAt: 0, key: '' })
  useEffect(() => {
    session.current = { startedAt: Date.now(), key: crypto.randomUUID() }
  }, [])

  useEffect(() => {
    if (state.status !== 'sent') return
    // The thank-you is much shorter than the form: bring it into view.
    doneRef.current?.scrollIntoView({ block: 'center' })
    doneRef.current?.focus({ preventScroll: true })
  }, [state])

  if (state.status === 'sent') {
    return (
      <div className="contact-done" ref={doneRef} tabIndex={-1} role="status">
        <h2 className="contact-done-title">{text.sentHeading}</h2>
        <p>{text.sentBody}</p>
        <button type="button" className="editorial-link contact-again" onClick={() => window.location.reload()}>
          <span className="header-cta-label">{text.sendAnother}</span>
        </button>
      </div>
    )
  }

  // A new key per attempt remounts the fields with what was typed (React
  // resets a form after its action runs) and with the server's verdict.
  return (
    <ContactFormBody
      key={'attempt' in state ? state.attempt : 'first'}
      locale={locale}
      services={services}
      quotation={quotation}
      action={action}
      pending={pending}
      session={session}
      serverErrors={state.status === 'invalid' ? state.errors : {}}
      values={'values' in state ? state.values : null}
      formError={
        state.status === 'rate-limited' ? text.errors.rateLimited
          : state.status === 'unavailable' ? text.errors.unavailable
            : state.status === 'failed' ? text.errors.failed
              : state.status === 'invalid' ? text.errors.summary
                : null
      }
    />
  )
}

function ContactFormBody({ locale, services, quotation, action, pending, session, serverErrors, values, formError }: {
  locale: Locale
  services: ContactServiceOption[]
  quotation?: QuotationOptions
  action: (form: FormData) => void
  pending: boolean
  session: React.RefObject<{ startedAt: number; key: string }>
  serverErrors: Errors
  values: ContactFormValues | null
  formError: string | null
}) {
  const text = contactCopy[locale]
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Errors>(serverErrors)
  const [summary, setSummary] = useState<string | null>(formError)
  const [country, setCountry] = useState((findDialCountry(values?.whatsappCountry) ?? defaultDialCountry).iso)
  const [phone, setPhone] = useState(values?.whatsapp ?? '')
  const [phoneNotice, setPhoneNotice] = useState<string | null>(null)
  const [email, setEmail] = useState(values?.email ?? '')
  const startServices = values?.services ?? quotation?.defaultServices ?? []
  const [chosen, setChosen] = useState<string[]>(startServices)
  // Marks the form as interactive once React has hydrated it (tests wait for
  // this instead of guessing with network idle).
  useEffect(() => {
    formRef.current?.setAttribute('data-ready', 'true')
  }, [])
  const dial = (findDialCountry(country) ?? defaultDialCountry).dial
  // A fix to offer for a wrong or suspicious address (gmail,com · gnail.com).
  const emailSuggestion = errors.email ? suggestEmail(email) : null
  const needStory = storyRequired(chosen)
  const fullNumber = phone.trim() ? normalizeWhatsApp(composeWhatsApp(dial, phone)) : null

  useEffect(() => {
    if (Object.keys(serverErrors).length) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [serverErrors])

  // Checks one field against the form it belongs to (taken from the event).
  const recheck = (field: FieldName, form: HTMLFormElement | null, onlyIfShown = false) => {
    if (!form || (onlyIfShown && !errors[field])) return
    setErrors((now) => ({ ...now, [field]: checkField(field, form) }))
  }
  type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

  const message = (field: FieldName): string | null => {
    const error = errors[field]
    if (!error) return null
    if (field === 'name' && error === 'too-short') return text.nameShort
    if (field === 'whatsapp' && error !== 'required') return text.errors.whatsapp
    if (field === 'email') return error === 'typo' ? text.errors.emailTypo : text.errors.email
    if (field === 'services') return text.errors.services
    if (field === 'message' && error === 'required') return text.errors.messageNeeded
    if (field === 'consent') return text.errors.consent
    if (field === 'message' && error === 'too-short') return text.errors.message
    return error === 'typo' ? text.errors.invalid : text.errors[error]
  }
  const fieldProps = (field: FieldName, hint?: boolean) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': [hint ? `${field}-hint` : '', errors[field] ? `${field}-error` : ''].filter(Boolean).join(' ') || undefined,
    onBlur: (event: React.FocusEvent<FieldElement>) => recheck(field, event.currentTarget.form),
    onInput: (event: React.FormEvent<FieldElement>) => recheck(field, event.currentTarget.form, true),
  })
  const errorText = (field: FieldName) => (message(field) ? <p className="contact-error" id={`${field}-error`} role="alert">{message(field)}</p> : null)

  return (
    <form
      className="contact-form"
      action={action}
      ref={formRef}
      noValidate
      onSubmit={(event) => {
        const form = event.currentTarget
        const found: Errors = {}
        for (const field of checkedFields) {
          const error = checkField(field, form)
          if (error) found[field] = error
        }
        if (Object.keys(found).length) {
          event.preventDefault()
          setErrors(found)
          setSummary(text.errors.summary)
          requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
          return
        }
        ;(form.elements.namedItem('startedAt') as HTMLInputElement).value = String(session.current.startedAt)
        ;(form.elements.namedItem('idempotencyKey') as HTMLInputElement).value = session.current.key
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      {quotation ? <input type="hidden" name="source" value="pricing" /> : null}
      <input type="hidden" name="startedAt" defaultValue="0" />
      <input type="hidden" name="idempotencyKey" defaultValue="" />
      {/* Left empty by people; bots that fill every field are ignored. */}
      <div className="contact-trap" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {summary ? <p className="contact-form-error" role="alert">{summary}</p> : null}

      <div className="contact-row">
        <div className="contact-field">
          <label htmlFor="contact-name">{text.name}</label>
          <input id="contact-name" name="name" defaultValue={values?.name} autoComplete="name" required maxLength={120} {...fieldProps('name')} />
          {errorText('name')}
        </div>
        <div className="contact-field">
          <label htmlFor="contact-organization">{text.organization} <span className="contact-optional">({text.optional})</span></label>
          <input id="contact-organization" name="organization" defaultValue={values?.organization} autoComplete="organization" maxLength={160} />
        </div>
      </div>

      <div className="contact-row">
        <div className="contact-field">
          <label htmlFor="contact-whatsapp">{text.whatsapp}</label>
          <div className={`contact-phone${errors.whatsapp ? ' is-invalid' : ''}`}>
            {/* The visible flag and code; the real select sits on top of it. */}
            <span className="contact-dial" aria-hidden="true">
              {(findDialCountry(country) ?? defaultDialCountry).flag} {dial}
              <svg viewBox="0 0 12 12"><path d="m3 4.5 3 3 3-3" /></svg>
            </span>
            <select
              className="contact-dial-select"
              name="whatsappCountry"
              aria-label={text.countryCode}
              value={country}
              onChange={(event) => {
                const form = event.currentTarget.form
                setCountry(event.target.value)
                requestAnimationFrame(() => recheck('whatsapp', form, true))
              }}
            >
              {dialCountries.map((option) => (
                <option key={option.iso} value={option.iso}>{option.flag} {option.name[locale]} ({option.dial})</option>
              ))}
            </select>
            <input
              id="contact-whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="812 3456 7890"
              required
              maxLength={20}
              value={phone}
              {...fieldProps('whatsapp', true)}
              onChange={(event) => {
                // The picker owns the country code: a typed +, code or leading 0 is removed, with a note why.
                const { value, removed } = cleanNationalNumber(dial, event.target.value)
                setPhone(value)
                if (removed) setPhoneNotice(text.phoneRemoved[removed])
                else if (!value) setPhoneNotice(null)
              }}
            />
          </div>
          {phoneNotice ? <p className="contact-note" role="status">{phoneNotice}</p> : null}
          <p className="contact-hint" id="whatsapp-hint">
            {fullNumber ? <><span className="contact-full-number">{text.fullNumber} {spaced(fullNumber, dial)}</span> · </> : null}
            {text.whatsappHint}
          </p>
          {errorText('whatsapp')}
        </div>
        <div className="contact-field">
          <label htmlFor="contact-email">{text.email} <span className="contact-optional">({text.optional})</span></label>
          <input id="contact-email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" inputMode="email" autoComplete="email" maxLength={254} {...fieldProps('email')} />
          {errorText('email')}
          {emailSuggestion ? (
            <div className="contact-suggest">
              <p>{text.emailSuggest} <strong>{emailSuggestion}</strong>?</p>
              <div className="contact-suggest-actions">
                <button type="button" className="contact-suggest-use" onClick={() => {
                  setEmail(emailSuggestion)
                  setErrors((now) => ({ ...now, email: undefined }))
                }}>{text.emailUse}</button>
                {errors.email === 'typo' ? (
                  <button type="button" className="contact-suggest-keep" onClick={(event) => {
                    const form = event.currentTarget.form
                    if (form) form.dataset.emailConfirmed = email.trim().toLowerCase()
                    setErrors((now) => ({ ...now, email: undefined }))
                  }}>{text.emailKeep}</button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {quotation ? (
        <div className="contact-field">
          <label htmlFor="contact-package">{text.packageLabel}</label>
          <select id="contact-package" className="contact-select" name="package" defaultValue={values?.package ?? quotation.selected ?? ''}>
            <option value="">{text.packageNone}</option>
            {quotation.packages.map((choice) => <option key={choice.key} value={choice.key}>{choice.label}</option>)}
          </select>
        </div>
      ) : null}

      <fieldset className={`contact-field contact-services${errors.services ? ' is-invalid' : ''}`} aria-describedby={errors.services ? 'services-hint services-error' : 'services-hint'}>
        <legend>{text.services}</legend>
        <p className="contact-hint" id="services-hint">{text.servicesHint}</p>
        <div className="contact-chips">
          {services.map((service) => (
            <label className="contact-chip" key={service.key}>
              <input
                type="checkbox"
                name="services"
                value={service.key}
                defaultChecked={startServices.includes(service.key)}
                onChange={(event) => {
                  const form = event.currentTarget.form
                  setChosen(form ? new FormData(form).getAll('services').map(String) : [])
                  recheck('services', form)
                  requestAnimationFrame(() => recheck('message', form, true))
                }}
              />
              <span>{service.title}</span>
            </label>
          ))}
        </div>
        {errorText('services')}
      </fieldset>

      <div className="contact-field">
        <label htmlFor="contact-message">{text.message} {needStory ? null : <span className="contact-optional">({text.optional})</span>}</label>
        <textarea id="contact-message" name="message" defaultValue={values?.message} rows={6} required={needStory} maxLength={3000} {...fieldProps('message', true)} />
        <p className="contact-hint" id="message-hint">{needStory ? text.messageNeeded : text.messageHint}</p>
        {errorText('message')}
      </div>

      <div className="contact-field">
        <label className="contact-consent">
          <input
            type="checkbox"
            name="consent"
            value="yes"
            defaultChecked={values?.consent}
            required
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
            onChange={(event) => recheck('consent', event.currentTarget.form, true)}
          />
          <span>{text.consent} <Link href={`/${locale}/privacy`} target="_blank">{text.privacy}</Link>.</span>
        </label>
        {errorText('consent')}
      </div>

      <button className="hero-cta contact-submit" type="submit" disabled={pending} aria-disabled={pending}>
        {pending ? text.sending : quotation ? text.submitQuotation : text.submit}
      </button>
    </form>
  )
}
