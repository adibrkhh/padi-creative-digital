import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { ClientEntry, ClientsSectionContent } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'
import { opticalScale } from '@/domain/media/logo-mark'

// PRD 07, revised by Adi (2026-11-28): a monochrome card grid. No category
// filter; every client is a quiet card with its logo and name. The roles
// (studio client, founder experience, collaboration) are stated in the intro
// and stay in the CMS. Logos whose background can be removed are one-colour
// silhouettes in the theme colour; the rest are shown as uploaded, in grey.

function Logo({ client }: { client: ClientEntry }) {
  // Same visual weight for every logo: a square seal is drawn taller than a
  // wide word mark (opticalScale), relative to the card's base height.
  const size = client.mark ?? client.logo
  const style = { '--logo-scale': opticalScale(size.width, size.height), aspectRatio: `${size.width} / ${size.height}` } as CSSProperties
  if (client.mark) {
    return <span className="client-mark" aria-hidden="true" style={{ ...style, ['--mark' as string]: `url("${client.mark.src}")` }} />
  }
  return (
    <Image
      className="client-logo"
      src={client.logo.src}
      alt=""
      width={client.logo.width}
      height={client.logo.height}
      style={style}
      unoptimized={skipImageOptimization(client.logo.src)}
    />
  )
}

function Card({ client }: { client: ClientEntry }) {
  const inner = (
    <>
      <span className="client-card-logo">
        <Logo client={client} />
      </span>
      <span className="client-card-name">{client.name}</span>
    </>
  )
  return (
    <li>
      {client.url ? (
        <a className="client-card" href={client.url} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <div className="client-card">{inner}</div>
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
