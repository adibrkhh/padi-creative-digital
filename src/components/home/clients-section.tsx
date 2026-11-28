import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { ClientEntry, ClientsSectionContent } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'
import { opticalScale } from '@/domain/media/logo-mark'

// PRD 07, revised by Adi (2026-11-28): a monochrome card grid. No category
// filter; every client is a quiet card with only its logo (Adi: no names),
// one colour until hovered, then in its own colours. The roles
// (studio client, founder experience, collaboration) are stated in the intro
// and stay in the CMS. Logos whose background can be removed are one-colour
// silhouettes in the theme colour; the rest are shown as uploaded, in grey.

function Logo({ client }: { client: ClientEntry }) {
  // Same visual weight for every logo: a square seal is drawn taller than a
  // wide word mark (opticalScale), relative to the card's base height.
  const scale = (width: number, height: number) =>
    ({ '--logo-scale': opticalScale(width, height), aspectRatio: `${width} / ${height}` }) as CSSProperties
  // The uploaded logo in its own colours: shown on hover/focus over a
  // silhouette, or (busy background, no silhouette) always, grey until then.
  const original = (
    <Image
      className="client-logo"
      src={client.logo.src}
      alt={client.mark ? '' : client.name}
      width={client.logo.width}
      height={client.logo.height}
      style={scale(client.logo.width, client.logo.height)}
      unoptimized={skipImageOptimization(client.logo.src)}
    />
  )
  if (!client.mark) return original
  return (
    <>
      <span
        className="client-mark"
        role="img"
        aria-label={client.name}
        style={{ ...scale(client.mark.width, client.mark.height), ['--mark' as string]: `url("${client.mark.src}")` }}
      />
      {original}
    </>
  )
}

function Card({ client }: { client: ClientEntry }) {
  const logo = (
    <span className="client-card-logo" data-mark={client.mark ? '' : undefined}>
      <Logo client={client} />
    </span>
  )
  return (
    <li>
      {client.url ? (
        <a className="client-card" href={client.url} target="_blank" rel="noopener noreferrer" title={client.name}>
          {logo}
        </a>
      ) : (
        <div className="client-card" title={client.name}>{logo}</div>
      )}
    </li>
  )
}

export function ClientsSection({ content }: { content: ClientsSectionContent }) {
  if (content.clients.length === 0) return null
  const demo = content.clients.some((client) => client.demo)

  return (
    <section className="home-section clients-section" id="clients" aria-labelledby="clients-heading">
      <div className="site-container">
        <header className="clients-header">
          <div>
            <p className="editorial-kicker">{content.kicker}</p>
            <h2 className="section-title" id="clients-heading">
              {content.heading}
              {demo ? <span className="demo-badge">DEMO</span> : null}
            </h2>
          </div>
          <p className="clients-intro">{content.intro}</p>
        </header>

        <ul className="clients-grid" aria-labelledby="clients-heading">
          {content.clients.map((client) => (
            <Card key={client.key} client={client} />
          ))}
        </ul>

        {content.testimonials.length > 0 ? (
          <ul className="testimonials">
            {content.testimonials.map((testimonial) => (
              <li key={testimonial.key}>
                <figure className="testimonial">
                  <blockquote>{testimonial.quote}</blockquote>
                  <figcaption>{testimonial.speaker}, {testimonial.attribution}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
