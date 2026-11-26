import type { Metadata } from 'next'
import Script from 'next/script'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { ContactFab } from '@/components/site/contact-fab'
import { Footer } from '@/components/site/footer'
import { Header } from '@/components/site/header'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { siteContent } from '@/content/site'
import { interfaceCopy } from '@/lib/i18n/content'
import { isLocale, locales } from '@/lib/i18n/locales'
import '../globals.css'

const baseMetadata: Metadata = {
  title: 'PAdi Creative Digital',
  description: 'Independent creative digital studio.',
  robots: { index: false, follow: false },
}

// C02a: the browser icon comes from site settings when one is published.
export async function generateMetadata(): Promise<Metadata> {
  const { favicon } = await siteContent.getBranding()
  return favicon ? { ...baseMetadata, icons: { icon: favicon.src } } : baseMetadata
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = interfaceCopy[locale]
  const [footer, branding] = await Promise.all([siteContent.getFooter(locale), siteContent.getBranding()])

  return (
    <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
      <head><Script src="/theme-init.js" strategy="beforeInteractive" /></head>
      <body>
        <ThemeProvider>
          {/* Target of the footer "Back to top" link (in-flow, unlike the sticky header). */}
          <div id="top" />
          <a className="skip-link" href="#main-content">{copy.skip}</a>
          <Header locale={locale} branding={branding} />
          {children}
          <Footer content={footer} locale={locale} branding={branding} />
          {/* Outside the header: its backdrop blur would pin a fixed child to it. */}
          <ContactFab href={`/${locale}/contact`} label={copy.contact} />
        </ThemeProvider>
      </body>
    </html>
  )
}
