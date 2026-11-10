import type { Metadata } from 'next'
import Script from 'next/script'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Header } from '@/components/site/header'
import { ThemeProvider, themeBootScript } from '@/components/theme/theme-provider'
import { interfaceCopy } from '@/lib/i18n/content'
import { isLocale, locales } from '@/lib/i18n/locales'
import '../globals.css'

export const metadata: Metadata = {
  title: 'PAdi Creative Digital',
  description: 'Independent creative digital studio.',
  robots: { index: false, follow: false },
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = interfaceCopy[locale]

  return (
    <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
      <head><Script id="padi-theme-boot" strategy="beforeInteractive">{themeBootScript}</Script></head>
      <body>
        <ThemeProvider>
          <a className="skip-link" href="#main-content">{copy.skip}</a>
          <Header locale={locale} />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
