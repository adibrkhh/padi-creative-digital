import Link from 'next/link'
import type { HeroSectionContent } from '@/content/contracts/homepage'
import { HeroGallery } from './hero-gallery'

// PRD 03: editorial headline with restrained descriptor, dual CTA and up to
// three CMS-chosen media. The approved logo is not yet supplied, so it is not
// rendered here (no reconstruction).
export function HeroSection({ content, locale }: { content: HeroSectionContent; locale: string }) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="site-container hero-grid">
        <div className="hero-heading-block">
          <p className="editorial-kicker">{content.kicker}</p>
          <h1 className="hero-title" id="hero-heading">{content.heading}</h1>
        </div>

        <div className="hero-copy">
          <p className="hero-descriptor">{content.descriptor}</p>
          <div className="hero-actions">
            <Link className="hero-cta" href={`/${locale}${content.primaryCta.path}`} prefetch={false}>
              {content.primaryCta.label}
            </Link>
            <Link className="editorial-link" href={`/${locale}${content.secondaryCta.path}`} prefetch={false}>
              <span className="header-cta-label">{content.secondaryCta.label}</span>
              <span className="header-cta-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {content.media.length > 0 ? (
          <HeroGallery
            media={content.media}
            label={content.galleryLabel}
            previousLabel={content.previousLabel}
            nextLabel={content.nextLabel}
            slideLabel={content.slideLabel}
          />
        ) : null}
      </div>
    </section>
  )
}
