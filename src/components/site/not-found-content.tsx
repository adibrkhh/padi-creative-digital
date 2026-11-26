'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { ContactMethod } from '@/content/contracts/site'
import { isLocale, type Locale } from '@/lib/i18n/locales'

const copy = {
  id: {
    kicker: 'Halaman tidak ditemukan',
    title: 'Halaman ini belum tersedia.',
    body: 'Alamat yang Anda buka tidak ada, atau halamannya masih kami siapkan.',
    home: 'Kembali ke beranda',
    contactLead: 'Ingin langsung berbicara dengan kami?',
  },
  en: {
    kicker: 'Page not found',
    title: 'This page is not available yet.',
    body: 'The address you opened does not exist, or the page is still being prepared.',
    home: 'Back to home',
    contactLead: 'Would you like to talk to us directly?',
  },
} as const

export function NotFoundContent({ contacts }: { contacts: Record<Locale, ContactMethod[]> }) {
  const params = useParams<{ locale?: string }>()
  const locale: Locale = params.locale && isLocale(params.locale) ? params.locale : 'id'
  const text = copy[locale]
  const methods = contacts[locale]
  return (
    <main className="not-found site-container" id="main-content">
      <p className="editorial-kicker">404 · {text.kicker}</p>
      <h1 className="not-found-title">{text.title}</h1>
      <p className="not-found-body">{text.body}</p>
      <Link className="hero-cta" href={`/${locale}`}>{text.home}</Link>
      {methods.length ? (
        <div className="not-found-contact">
          <p>{text.contactLead}</p>
          <ul>
            {methods.map((method) => (
              <li key={method.key}><a className="editorial-link" href={method.href}><span className="header-cta-label">{method.label}: {method.value}</span></a></li>
            ))}
          </ul>
        </div>
      ) : null}
    </main>
  )
}
