import { notFound } from 'next/navigation'
import { ExpertiseSection } from '@/components/home/expertise-section'
import { HeroSection } from '@/components/home/hero-section'
import { ProcessSection } from '@/components/home/process-section'
import { homepageContent } from '@/content/homepage'
import { isLocale } from '@/lib/i18n/locales'

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [hero, expertise, process] = await Promise.all([
    homepageContent.getHeroSection(locale),
    homepageContent.getExpertiseSection(locale),
    homepageContent.getProcessSection(locale),
  ])

  return (
    <main id="main-content">
      {/* PRD 00 order: Hero, Selected Works, Expertise, Studio, Clients, Process, … */}
      <HeroSection content={hero} locale={locale} />
      <ExpertiseSection content={expertise} locale={locale} />
      <ProcessSection content={process} />
    </main>
  )
}
