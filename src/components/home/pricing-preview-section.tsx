import Link from 'next/link'
import type { PricingPreviewContent } from '@/content/contracts/homepage'
import { formatPackagePrice } from '@/lib/pricing/format'

// PRD 09: homepage preview of Monthly Retainer and Custom Projects. Prices come
// from the same source as /pricing; quote-only packages never show an amount.
export function PricingPreviewSection({ content, locale }: { content: PricingPreviewContent; locale: 'id' | 'en' }) {
  return (
    <section className="home-section pricing-section" id="pricing" aria-labelledby="pricing-heading">
      <div className="site-container">
        <header className="works-header">
          <div>
            <p className="editorial-kicker">{content.kicker}</p>
            <h2 className="section-title" id="pricing-heading">{content.heading}</h2>
          </div>
          <Link className="editorial-link" href={`/${locale}/pricing`} prefetch={false}>
            <span className="header-cta-label">{content.viewAllLabel}</span>
            <span className="header-cta-arrow" aria-hidden="true">→</span>
          </Link>
        </header>

        <ul className="pricing-cards">
          {content.cards.map((card) => (
            <li className="pricing-card" key={card.key} data-package={card.key}>
              <h3 className="pricing-title">{card.title}</h3>
              <p className="pricing-price">{formatPackagePrice(card.price, locale, content)}</p>
              <p className="pricing-summary">{card.summary}</p>
              {card.items.length > 0 ? (
                <ul className="pricing-items">
                  {card.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              ) : null}
              <Link className="hero-cta pricing-cta" href={`/${locale}/pricing?package=${card.key}#quotation`} prefetch={false}>
                {card.ctaLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
