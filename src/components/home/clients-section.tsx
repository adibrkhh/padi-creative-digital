'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { ClientEntry, ClientsSectionContent } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'
import { opticalScale } from '@/domain/media/logo-mark'

// PRD 07, revised by Adi (2026-11-28): no category filter; every logo runs
// in two rows that drift in opposite directions (dual-row marquee), small
// enough to keep the section short on every screen. The roles (studio
// client, founder experience, collaboration) are stated in the intro and
// stay in the CMS. Motion pauses on hover, on keyboard focus and with the
// pause button (WCAG 2.2.2); with reduced motion the logos simply wrap.
// Logos whose background can be removed are shown as one-colour silhouettes
// in the theme colour; the rest as uploaded, in grey.

/** One row needs at least this many logos per loop to fill wide screens. */
const minimumPerLoop = 9

function rows(clients: ClientEntry[]) {
  if (clients.length < 6) return [clients]
  const half = Math.ceil(clients.length / 2)
  return [clients.slice(0, half), clients.slice(half)]
}

function Logo({ client, hidden }: { client: ClientEntry; hidden: boolean }) {
  // Same visual weight for every logo: a square seal is drawn taller than a
  // wide word mark (opticalScale), relative to the row's base height.
  const size = client.mark ?? client.logo
  const style = { '--logo-scale': opticalScale(size.width, size.height), aspectRatio: `${size.width} / ${size.height}` } as CSSProperties
  const image = client.mark ? (
    // One-colour silhouette painted in the theme colour (CSS mask).
    <span
      className="client-mark"
      role={hidden ? undefined : 'img'}
      aria-label={hidden ? undefined : client.name}
      style={{ ...style, ['--mark' as string]: `url("${client.mark.src}")` }}
    />
  ) : (
    <Image
      className="client-logo"
      src={client.logo.src}
      alt={hidden ? '' : client.name}
      width={client.logo.width}
      height={client.logo.height}
      style={style}
      unoptimized={skipImageOptimization(client.logo.src)}
    />
  )
  return (
    <li className="client-item" aria-hidden={hidden || undefined}>
      {client.url ? (
        <a className="client-link" href={client.url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined}>
          {image}
        </a>
      ) : (
        image
      )}
    </li>
  )
}

function MarqueeRow({ clients, reverse }: { clients: ClientEntry[]; reverse: boolean }) {
  // Each loop repeats the row until it is wide enough; the track holds two
  // identical loops and slides by one loop, so the motion never jumps.
  const repeats = Math.max(1, Math.ceil(minimumPerLoop / clients.length))
  const loop = Array.from({ length: repeats }, (_, round) => clients.map((client) => ({ client, round }))).flat()
  const style = { '--marquee-duration': `${loop.length * 3.2}s` } as CSSProperties
  return (
    <div className="clients-row" data-direction={reverse ? 'right' : 'left'}>
      <ul className="clients-track" style={style}>
        {loop.map(({ client, round }) => (
          <Logo key={`a-${round}-${client.key}`} client={client} hidden={round > 0} />
        ))}
        {loop.map(({ client, round }) => (
          <Logo key={`b-${round}-${client.key}`} client={client} hidden />
        ))}
      </ul>
    </div>
  )
}

export function ClientsSection({ content }: { content: ClientsSectionContent }) {
  const rootRef = useRef<HTMLElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    rootRef.current?.setAttribute('data-hydrated', '')
  }, [])

  if (content.clients.length === 0) return null
  const demo = content.clients.some((client) => client.demo)

  return (
    <section className="home-section clients-section" id="clients" aria-labelledby="clients-heading" ref={rootRef}>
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
      </div>

      <div className="clients-marquee" data-paused={paused || undefined} role="region" aria-label={content.listLabel}>
        {rows(content.clients).map((row, index) => (
          <MarqueeRow key={index} clients={row} reverse={index % 2 === 1} />
        ))}
      </div>

      <div className="site-container clients-controls">
        <button className="clients-pause" type="button" onClick={() => setPaused((value) => !value)}>
          <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
          {paused ? content.playLabel : content.pauseLabel}
        </button>
      </div>

      {content.testimonials.length > 0 ? (
        <div className="site-container">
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
        </div>
      ) : null}
    </section>
  )
}
