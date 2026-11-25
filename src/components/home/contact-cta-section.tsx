import Link from 'next/link'
import type { ContactCtaContent } from '@/content/contracts/homepage'

// PRD 11: closing homepage CTA. The lead form lives on /contact (P04/F05);
// WhatsApp appears only when an approved number is supplied.
export function ContactCtaSection({ content, locale }: { content: ContactCtaContent; locale: string }) {
  return (
    <section className="home-section contact-cta-section" id="contact" aria-labelledby="contact-heading">
      <div className="site-container contact-cta">
        <div>
          <p className="editorial-kicker">{content.kicker}</p>
          <h2 className="contact-cta-title" id="contact-heading">{content.heading}</h2>
        </div>
        <div className="contact-cta-copy">
          <p className="contact-cta-body">{content.body}</p>
          <div className="contact-cta-actions">
          <Link className="hero-cta" href={`/${locale}${content.primaryCta.path}`} prefetch={false}>
            {content.primaryCta.label}
          </Link>
            {content.whatsapp ? (
              <a className="editorial-link" href={content.whatsapp.href} target="_blank" rel="noopener noreferrer">
                <span className="header-cta-label">{content.whatsapp.label}</span>
                <span className="header-cta-arrow" aria-hidden="true">↗</span>
              </a>
            ) : null}
          </div>
          {content.pendingNote ? <p className="pending-note">{content.pendingNote}</p> : null}
        </div>
      </div>
    </section>
  )
}
