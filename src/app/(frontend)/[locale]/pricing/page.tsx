import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ContactForm } from '@/components/contact/contact-form'
import type { PricingPreviewCard } from '@/content/contracts/homepage'
import { packageTypes, type PackageType, type PricingPackage } from '@/content/contracts/pricing'
import { homepageContent } from '@/content/homepage'
import { packageChoices, pricingContent } from '@/content/pricing'
import { contactCopy } from '@/lib/i18n/contact'
import { isLocale, type Locale } from '@/lib/i18n/locales'
import { pricingCopy } from '@/lib/i18n/pricing'
import { formatPackagePrice } from '@/lib/pricing/format'

// P02 (PRD 09/13): Hybrid Pricing. Four sections (retainers, projects, à la
// carte, custom), cards with the summary always visible and details in an
// expandable panel, and the quotation form (#quotation) that records the
// chosen package with the lead. Only published, approved prices show; until
// packages exist, the approved retainer and project lists show as
// price-on-request entries. Pillar anchors (#creative-branding, …) serve the
// homepage Services links.

const previewKeyFor: Partial<Record<PackageType, PricingPreviewCard['key']>> = { retainer: 'monthly-retainer', project: 'custom-projects' }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const copy = pricingCopy[locale]
  return { title: `${copy.metaTitle} · PAdi Creative Digital`, description: copy.metaDescription, alternates: { canonical: `/${locale}/pricing`, languages: { id: '/id/pricing', en: '/en/pricing', 'x-default': '/id/pricing' } } }
}

function PackageCard({ entry, locale, labels, anchors }: { entry: PricingPackage; locale: Locale; labels: Parameters<typeof formatPackagePrice>[2]; anchors: string[] }) {
  const copy = pricingCopy[locale]
  const hasDetails = entry.inclusions.length || entry.exclusions.length || entry.addOns.length || entry.terms
  const list = (title: string, items: string[]) => (items.length ? (
    <div className="price-detail-group">
      <h4>{title}</h4>
      <ul className="pricing-items">{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  ) : null)
  return (
    <li className="pricing-card price-card" data-package={entry.key}>
      {anchors.map((anchor) => <span key={anchor} id={anchor} className="price-anchor" aria-hidden="true" />)}
      <h3 className="pricing-title">{entry.title}</h3>
      <p className="pricing-price">{formatPackagePrice(entry.price, locale, labels)}</p>
      <p className="pricing-summary">{entry.summary}</p>
      {hasDetails ? (
        <details className="price-details">
          <summary>{copy.details}</summary>
          <div className="price-details-body">
            {list(copy.included, entry.inclusions)}
            {list(copy.excluded, entry.exclusions)}
            {list(copy.addOns, entry.addOns)}
            {entry.terms ? <div className="price-detail-group"><h4>{copy.terms}</h4><p>{entry.terms}</p></div> : null}
          </div>
        </details>
      ) : null}
      <Link className="hero-cta pricing-cta" href={`/${locale}/pricing?package=${encodeURIComponent(entry.key)}#quotation`} prefetch={false}>{copy.choose}</Link>
    </li>
  )
}

export default async function PricingPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ package?: string | string[] }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const requested = (await searchParams).package
  const copy = pricingCopy[locale]
  const contactText = contactCopy[locale]
  const [preview, packages, choices, expertise] = await Promise.all([
    homepageContent.getPricingPreview(locale),
    pricingContent.listPackages(locale),
    packageChoices(locale),
    homepageContent.getExpertiseSection(locale),
  ])
  const selected = choices.find((choice) => choice.key === (Array.isArray(requested) ? requested[0] : requested))?.key
  const selectedPackage = packages.find((entry) => entry.key === selected)
  const services = [...expertise.pillars.map((pillar) => ({ key: pillar.key, title: pillar.title })), { key: 'other', title: contactText.other }]

  // Each pillar anchor goes on the first package of that pillar; pillars
  // without a package land on the retainer section.
  const anchored = new Set<string>()
  const anchorsFor = (entry: PricingPackage) => {
    if (!entry.pillar || anchored.has(entry.pillar)) return []
    anchored.add(entry.pillar)
    return [entry.pillar]
  }
  const sections = packageTypes.map((type) => ({ type, entries: packages.filter((entry) => entry.type === type) }))
  const cardsByType = Object.fromEntries(sections.map(({ type, entries }) => [type, entries.map((entry) => ({ entry, anchors: anchorsFor(entry) }))]))
  const leftoverAnchors = expertise.pillars.map((pillar) => pillar.key).filter((key) => !anchored.has(key))
  // Custom Solutions and the quotation form are one closing section (no
  // repeated call to action); the other sections show when they have content.
  const visible = sections.filter(({ type, entries }) => entries.length || type === 'retainer' || type === 'project' || type === 'custom')
  const custom = cardsByType.custom ?? []

  return (
    <main id="main-content" className="insights-page pricing-page site-container">
      <header className="insights-page-header">
        <h1 className="insights-page-title">{copy.title}</h1>
        <p className="insights-page-intro">{copy.intro}</p>
      </header>

      <nav className="insights-filter" aria-label={copy.sectionsLabel}>
        <ul>
          {visible.map(({ type }) => <li key={type}><a href={type === 'custom' ? '#quotation' : `#${type}`}>{copy.sections[type].title}</a></li>)}
        </ul>
      </nav>

      {visible.filter(({ type }) => type !== 'custom').map(({ type, entries }) => {
        const previewCard = preview.cards.find((card) => card.key === previewKeyFor[type])
        const intro = copy.sections[type].intro || previewCard?.summary || ''
        return (
          <section key={type} className="price-section" id={type} aria-labelledby={`${type}-heading`}>
            {type === 'retainer' ? leftoverAnchors.map((anchor) => <span key={anchor} id={anchor} className="price-anchor" aria-hidden="true" />) : null}
            <header className="price-section-header">
              <h2 className="price-section-title" id={`${type}-heading`}>{copy.sections[type].title}</h2>
              {intro ? <p className="insights-page-intro">{intro}</p> : null}
            </header>
            {entries.length ? (
              <ul className="price-grid">
                {cardsByType[type].map(({ entry, anchors }) => <PackageCard key={entry.key} entry={entry} locale={locale} labels={preview} anchors={anchors} />)}
              </ul>
            ) : previewCard ? (
              // No published packages yet: the approved list, price on request.
              <div className="pricing-card price-card price-fallback">
                <p className="pricing-price">{preview.quoteOnlyLabel}</p>
                <ul className="pricing-items">{previewCard.items.map((item) => <li key={item}>{item}</li>)}</ul>
                <Link className="hero-cta pricing-cta" href={`/${locale}/pricing?package=${previewCard.key}#quotation`} prefetch={false}>{previewCard.ctaLabel}</Link>
              </div>
            ) : null}
          </section>
        )
      })}

      <section className="price-section price-quotation" id="quotation" aria-labelledby="quotation-heading">
        <span id="custom" className="price-anchor" aria-hidden="true" />
        <header className="price-section-header">
          <h2 className="price-section-title" id="quotation-heading">{copy.sections.custom.title}</h2>
          <p className="insights-page-intro">{copy.sections.custom.intro}</p>
        </header>
        {custom.length ? (
          <ul className="price-grid price-custom-grid">
            {custom.map(({ entry, anchors }) => <PackageCard key={entry.key} entry={entry} locale={locale} labels={preview} anchors={anchors} />)}
          </ul>
        ) : null}
        <div className="contact-card">
          <h3 className="contact-form-title">{copy.quotationTitle}</h3>
          <ContactForm
            key={selected ?? 'none'}
            locale={locale}
            services={services}
            quotation={{ packages: choices, selected, defaultServices: selectedPackage?.pillar ? [selectedPackage.pillar] : undefined }}
          />
        </div>
      </section>
    </main>
  )
}
