import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ClientsSection } from '@/components/home/clients-section'
import { ContactCtaSection } from '@/components/home/contact-cta-section'
import { ExpertiseSection } from '@/components/home/expertise-section'
import { HeroSection } from '@/components/home/hero-section'
import { InsightsPreviewSection } from '@/components/home/insights-preview-section'
import { PricingPreviewSection } from '@/components/home/pricing-preview-section'
import { ProcessSection } from '@/components/home/process-section'
import { SelectedWorksSection } from '@/components/home/selected-works-section'
import { StudioSection } from '@/components/home/studio-section'
import { homepageContent } from '@/content/homepage'
import { siteContent } from '@/content/site'
import { absoluteUrl, JsonLd, pageAlternates } from '@/lib/seo'
import { isLocale } from '@/lib/i18n/locales'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? { alternates: pageAlternates(locale, '') } : {}
}

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [hero, works, expertise, studio, clients, process, pricing, insights, contact, footer, branding] = await Promise.all([
    homepageContent.getHeroSection(locale),
    homepageContent.getSelectedWorks(locale),
    homepageContent.getExpertiseSection(locale),
    homepageContent.getStudioSection(locale),
    homepageContent.getClientsSection(locale),
    homepageContent.getProcessSection(locale),
    homepageContent.getPricingPreview(locale),
    homepageContent.getInsightsPreview(locale),
    homepageContent.getContactCta(locale),
    siteContent.getFooter(locale),
    siteContent.getBranding(),
  ])
  // Q02 (PRD 17): who the site belongs to. Only approved facts: the name, the
  // approved description, the uploaded logo and verified social accounts.
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'PAdi Creative Digital',
    url: absoluteUrl(`/${locale}`),
    description: footer.description,
    ...(branding.logo ? { logo: absoluteUrl(branding.logo.src) } : {}),
    ...(footer.socialAccounts.length ? { sameAs: footer.socialAccounts.map((account) => account.href) } : {}),
  }

  return (
    <main id="main-content">
      <JsonLd data={organization} />
      {/* PRD 00 order: Hero, Selected Works, Expertise, Studio, Clients, Process,
          Pricing, Insights, Contact CTA; the Footer is site-wide (layout). */}
      <HeroSection content={hero} locale={locale} />
      <SelectedWorksSection content={works} locale={locale} />
      <ExpertiseSection content={expertise} locale={locale} />
      <StudioSection content={studio} />
      <ClientsSection content={clients} />
      <ProcessSection content={process} />
      <PricingPreviewSection content={pricing} locale={locale} />
      <InsightsPreviewSection content={insights} locale={locale} />
      <ContactCtaSection content={contact} locale={locale} />
    </main>
  )
}
