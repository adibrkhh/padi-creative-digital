import { notFound } from 'next/navigation'
import { ClientsSection } from '@/components/home/clients-section'
import { ExpertiseSection } from '@/components/home/expertise-section'
import { HeroSection } from '@/components/home/hero-section'
import { InsightsPreviewSection } from '@/components/home/insights-preview-section'
import { PricingPreviewSection } from '@/components/home/pricing-preview-section'
import { ProcessSection } from '@/components/home/process-section'
import { SelectedWorksSection } from '@/components/home/selected-works-section'
import { StudioSection } from '@/components/home/studio-section'
import { homepageContent } from '@/content/homepage'
import { isLocale } from '@/lib/i18n/locales'

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [hero, works, expertise, studio, clients, process, pricing, insights] = await Promise.all([
    homepageContent.getHeroSection(locale),
    homepageContent.getSelectedWorks(locale),
    homepageContent.getExpertiseSection(locale),
    homepageContent.getStudioSection(locale),
    homepageContent.getClientsSection(locale),
    homepageContent.getProcessSection(locale),
    homepageContent.getPricingPreview(locale),
    homepageContent.getInsightsPreview(locale),
  ])

  return (
    <main id="main-content">
      {/* PRD 00 order: Hero, Selected Works, Expertise, Studio, Clients, Process, … */}
      <HeroSection content={hero} locale={locale} />
      <SelectedWorksSection content={works} locale={locale} />
      <ExpertiseSection content={expertise} locale={locale} />
      <StudioSection content={studio} />
      <ClientsSection content={clients} />
      <ProcessSection content={process} />
      <PricingPreviewSection content={pricing} locale={locale} />
      <InsightsPreviewSection content={insights} locale={locale} />
    </main>
  )
}
