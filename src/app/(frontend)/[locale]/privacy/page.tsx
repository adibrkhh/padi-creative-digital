import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/site/legal-page'
import { legalCopy } from '@/lib/i18n/legal'
import { isLocale } from '@/lib/i18n/locales'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? { title: `${legalCopy[locale].privacy.title} · PAdi Creative Digital` } : {}
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <LegalPage document={legalCopy[locale].privacy} />
}
