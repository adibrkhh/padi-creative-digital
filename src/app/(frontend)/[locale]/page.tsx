import { notFound } from 'next/navigation'
import { interfaceCopy } from '@/lib/i18n/content'
import { isLocale } from '@/lib/i18n/locales'

export default async function LocaleHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = interfaceCopy[locale]

  return (
    <main className="site-container foundation-main" id="main-content">
      <div className="foundation-grid">
        <div>
          <p className="editorial-kicker">{copy.kicker}</p>
          <h1 className="foundation-title">{copy.title}</h1>
        </div>
        <p className="foundation-note">{copy.note}</p>
      </div>
    </main>
  )
}
