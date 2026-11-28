import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { ContactFab } from '@/components/site/contact-fab'
import { Footer } from '@/components/site/footer'
import { Header } from '@/components/site/header'
import { NavigationProgress } from '@/components/site/navigation-progress'
import { PreviewBanner } from '@/components/site/preview-banner'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { isContentPreview } from '@/content/preview'
import { siteContent } from '@/content/site'
import { interfaceCopy } from '@/lib/i18n/content'
import { isLocale, locales } from '@/lib/i18n/locales'
import { isIndexingEnabled, siteOrigin } from '@/lib/seo'
import '../globals.css'
import { siteThemeBoot } from '@/lib/theme-boot'

// Q02: absolute URLs for canonical and Open Graph; noindex everywhere until
// the launch switch (SITE_INDEXING=1 on Production) is turned on.
const baseMetadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: 'PAdi Creative Digital',
  description: 'Independent creative digital studio.',
  robots: isIndexingEnabled() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { siteName: 'PAdi Creative Digital', type: 'website' },
}

// Localized description (the approved brand descriptor) and the browser icon from site settings when published (C02a).
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return baseMetadata
  const [{ favicon }, footer] = await Promise.all([siteContent.getBranding(), siteContent.getFooter(locale)])
  return {
    ...baseMetadata,
    description: footer.description,
    openGraph: { ...baseMetadata.openGraph, locale: locale === 'id' ? 'id_ID' : 'en_US', description: footer.description },
    ...(favicon ? { icons: { icon: favicon.src } } : {}),
  }
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = interfaceCopy[locale]
  const [footer, branding, preview] = await Promise.all([siteContent.getFooter(locale), siteContent.getBranding(), isContentPreview()])

  return (
    <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* Runs before the first paint (see src/lib/theme-boot.ts). */}
        <script dangerouslySetInnerHTML={{ __html: siteThemeBoot }} />
      </head>
      <body>
        <NavigationProgress />
        <ThemeProvider>
          {/* Target of the footer "Back to top" link (in-flow, unlike the sticky header). */}
          <div id="top" />
          <a className="skip-link" href="#main-content">{copy.skip}</a>
          {preview ? <PreviewBanner locale={locale} /> : null}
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
