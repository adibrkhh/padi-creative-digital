import { notFound } from 'next/navigation'
import { ExpertiseSection } from '@/components/home/expertise-section'
import { ProcessSection } from '@/components/home/process-section'
import { homepageContent } from '@/content/homepage'
import { interfaceCopy } from '@/lib/i18n/content'
import { isLocale } from '@/lib/i18n/locales'

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = interfaceCopy[locale]
  const [expertise, process] = await Promise.all([
    homepageContent.getExpertiseSection(locale),
    homepageContent.getProcessSection(locale),
  ])

  return (
    <main id="main-content">
      {/* Interim introduction until the Hero task (H01) replaces it. */}
      <div className="site-container foundation-main">
        <div className="foundation-grid">
          <div>
            <p className="editorial-kicker">{copy.kicker}</p>
            <h1 className="foundation-title">{copy.title}</h1>
          </div>
          <p className="foundation-note">{copy.note}</p>
        </div>
      </div>

      {/* PRD 00 order: Hero, Selected Works, Expertise, Studio, Clients, Process, … */}
      <ExpertiseSection content={expertise} locale={locale} />
      <ProcessSection content={process} />
    </main>
  )
}
