import type { StudioSectionContent } from '@/content/contracts/homepage'
import { LeadershipCarousel } from './leadership-carousel'

// PRD 06 + C06 (Adi, 2026-11-28): "The Leadership" — introduction on the
// left, then a fluid carousel with one card per person. Only authentic
// portraits are shown; until they exist each card shows initials.
export function StudioSection({ content, number }: { content: StudioSectionContent; number?: string }) {
  return (
    <section className="home-section studio-section" id="studio" aria-labelledby="studio-heading">
      <span className="leaders-circle" aria-hidden="true" />
      <div className="site-container">
        <div className="leaders-intro">
          <div>
            <p className="editorial-kicker">
              {number ? <span className="leaders-number" aria-hidden="true">{number} / </span> : null}
              {content.kicker}
            </p>
            <h2 className="section-title leaders-title" id="studio-heading">{content.heading}</h2>
          </div>
          <div className="studio-paragraphs">
            {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <LeadershipCarousel people={content.people} labels={content.labels} photoPendingLabel={content.photoPendingLabel} />
      </div>
    </section>
  )
}
