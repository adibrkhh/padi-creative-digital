'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'
import { submitContactForm, type ContactFormState } from '@/server/crm/contact-action'
import { contactCopy } from '@/lib/i18n/contact'
import type { Locale } from '@/lib/i18n/locales'

type FieldName = 'name' | 'organization' | 'whatsapp' | 'email' | 'services' | 'message' | 'consent'

export interface ContactServiceOption {
  key: string
  title: string
}

const initialState: ContactFormState = { status: 'idle' }

// P04 lead form. Works as a plain form; with JavaScript it shows errors
// inline, keeps what was typed, prevents double sends (one idempotency key per
// form) and moves focus to the first problem or to the thank-you message.
export function ContactForm({ locale, services }: { locale: Locale; services: ContactServiceOption[] }) {
  const text = contactCopy[locale]
  const [state, action, pending] = useActionState(submitContactForm, initialState)
  // When the visitor opened the form, and one key for every retry of this
  // form (a double click or a retry after an error never saves twice).
  const startedAt = useRef(0)
  const idempotencyKey = useRef('')
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    startedAt.current = Date.now()
    idempotencyKey.current = crypto.randomUUID()
  }, [])

  const stamp = (event: React.FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget
    ;(form.elements.namedItem('startedAt') as HTMLInputElement).value = String(startedAt.current)
    ;(form.elements.namedItem('idempotencyKey') as HTMLInputElement).value = idempotencyKey.current
  }

  useEffect(() => {
    if (state.status === 'sent') {
      // The thank-you is much shorter than the form: bring it into view.
      doneRef.current?.scrollIntoView({ block: 'center' })
      doneRef.current?.focus({ preventScroll: true })
    }
    if (state.status === 'invalid') formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  if (state.status === 'sent') {
    return (
      <div className="contact-done" ref={doneRef} tabIndex={-1} role="status">
        <h2 className="contact-done-title">{text.sentHeading}</h2>
        <p>{text.sentBody}</p>
        <button
          type="button"
          className="editorial-link contact-again"
          onClick={() => window.location.reload()}
        >
          <span className="header-cta-label">{text.sendAnother}</span>
        </button>
      </div>
    )
  }

  const errors = state.status === 'invalid' ? state.errors : {}
  const values = 'values' in state ? state.values : null
  const message = (field: FieldName): string | null => {
    const error = errors[field]
    if (!error) return null
    if (field === 'whatsapp' && error !== 'required') return text.errors.whatsapp
    if (field === 'email') return text.errors.email
    if (field === 'consent') return text.errors.consent
    if (field === 'message' && error === 'too-short') return text.errors.message
    return text.errors[error]
  }
  const fieldProps = (field: FieldName, hint?: boolean) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': [hint ? `${field}-hint` : '', errors[field] ? `${field}-error` : ''].filter(Boolean).join(' ') || undefined,
  })
  const errorText = (field: FieldName) => (message(field) ? <p className="contact-error" id={`${field}-error`}>{message(field)}</p> : null)
  const formError =
    state.status === 'rate-limited' ? text.errors.rateLimited
      : state.status === 'unavailable' ? text.errors.unavailable
        : state.status === 'failed' ? text.errors.failed
          : state.status === 'invalid' ? text.errors.summary
            : null

  return (
    // A new key per attempt remounts the fields with what was typed (React
    // resets a form after its action runs).
    <form className="contact-form" action={action} onSubmit={stamp} ref={formRef} noValidate key={'attempt' in state ? state.attempt : 'first'}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="startedAt" defaultValue="0" />
      <input type="hidden" name="idempotencyKey" defaultValue="" />
      {/* Left empty by people; bots that fill every field are ignored. */}
      <div className="contact-trap" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {formError ? <p className="contact-form-error" role="alert">{formError}</p> : null}

      <div className="contact-row">
        <div className="contact-field">
          <label htmlFor="contact-name">{text.name}</label>
          <input id="contact-name" name="name" defaultValue={values?.name} autoComplete="name" required maxLength={120} {...fieldProps('name')} />
          {errorText('name')}
        </div>
        <div className="contact-field">
          <label htmlFor="contact-organization">{text.organization} <span className="contact-optional">({text.optional})</span></label>
          <input id="contact-organization" name="organization" defaultValue={values?.organization} autoComplete="organization" maxLength={160} {...fieldProps('organization')} />
          {errorText('organization')}
        </div>
      </div>

      <div className="contact-row">
        <div className="contact-field">
          <label htmlFor="contact-whatsapp">{text.whatsapp}</label>
          <input id="contact-whatsapp" name="whatsapp" defaultValue={values?.whatsapp} type="tel" inputMode="tel" autoComplete="tel" required maxLength={32} {...fieldProps('whatsapp', true)} />
          <p className="contact-hint" id="whatsapp-hint">{text.whatsappHint}</p>
          {errorText('whatsapp')}
        </div>
        <div className="contact-field">
          <label htmlFor="contact-email">{text.email} <span className="contact-optional">({text.optional})</span></label>
          <input id="contact-email" name="email" defaultValue={values?.email} type="email" inputMode="email" autoComplete="email" maxLength={254} {...fieldProps('email')} />
          {errorText('email')}
        </div>
      </div>

      <fieldset className="contact-field contact-services" aria-describedby="services-hint">
        <legend>{text.services} <span className="contact-optional">({text.optional})</span></legend>
        <p className="contact-hint" id="services-hint">{text.servicesHint}</p>
        <div className="contact-chips">
          {services.map((service) => (
            <label className="contact-chip" key={service.key}>
              <input type="checkbox" name="services" value={service.key} defaultChecked={values?.services.includes(service.key)} />
              <span>{service.title}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="contact-field">
        <label htmlFor="contact-message">{text.message}</label>
        <textarea id="contact-message" name="message" defaultValue={values?.message} rows={6} required maxLength={3000} {...fieldProps('message', true)} />
        <p className="contact-hint" id="message-hint">{text.messageHint}</p>
        {errorText('message')}
      </div>

      <div className="contact-field">
        <label className="contact-consent">
          <input type="checkbox" name="consent" value="yes" defaultChecked={values?.consent} required {...fieldProps('consent')} />
          <span>{text.consent} <Link href={`/${locale}/privacy`} target="_blank">{text.privacy}</Link>.</span>
        </label>
        {errorText('consent')}
      </div>

      <button className="hero-cta contact-submit" type="submit" disabled={pending} aria-disabled={pending}>
        {pending ? text.sending : text.submit}
      </button>
    </form>
  )
}
