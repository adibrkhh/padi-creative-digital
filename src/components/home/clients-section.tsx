'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { clientCategories, type ClientCategory, type ClientsSectionContent } from '@/content/contracts/homepage'

type Filter = 'all' | ClientCategory

// PRD 07: filterable logo grid (All / Studio Clients / Founder Experience /
// Creative Collaborations). Filtering happens in place, buttons expose
// aria-pressed, and the result count is announced politely. Each logo keeps
// its attribution label so founder experience is never read as studio work.
export function ClientsSection({ content }: { content: ClientsSectionContent }) {
  const rootRef = useRef<HTMLElement>(null)
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    rootRef.current?.setAttribute('data-hydrated', '')
  }, [])

  if (content.clients.length === 0) return null

  const visible = filter === 'all' ? content.clients : content.clients.filter((client) => client.category === filter)
  const filters: Filter[] = ['all', ...clientCategories]
  const label = (option: Filter) => (option === 'all' ? content.allLabel : content.categoryLabels[option])

  return (
    <section className="home-section clients-section" id="clients" aria-labelledby="clients-heading" ref={rootRef}>
      <div className="site-container">
        <header className="clients-header">
          <div>
            <p className="editorial-kicker">{content.kicker}</p>
            <h2 className="section-title" id="clients-heading">{content.heading}</h2>
          </div>
          <p className="clients-intro">{content.intro}</p>
        </header>

        <div className="clients-filters" role="group" aria-label={content.filterLabel}>
          {filters.map((option) => (
            <button
              className="clients-filter"
              type="button"
              key={option}
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
            >
              {label(option)}
            </button>
          ))}
        </div>

        <p className="clients-status" role="status">{content.resultLabel.replace('{count}', String(visible.length))}</p>

        {visible.length > 0 ? (
          <ul className="clients-grid">
            {visible.map((client) => (
              <li className="client-tile" key={client.key} data-category={client.category}>
                {client.url ? (
                  <a className="client-link" href={client.url} target="_blank" rel="noopener noreferrer">
                    <Image className="client-logo" src={client.logo.src} alt={client.name} width={client.logo.width} height={client.logo.height} unoptimized={client.logo.src.endsWith('.svg') || client.logo.src.startsWith('/api/')} />
                  </a>
                ) : (
                  <Image className="client-logo" src={client.logo.src} alt={client.name} width={client.logo.width} height={client.logo.height} unoptimized={client.logo.src.endsWith('.svg') || client.logo.src.startsWith('/api/')} />
                )}
                <span className="client-category">{content.categoryLabels[client.category]}</span>
                {client.demo ? <span className="demo-badge">DEMO</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="clients-empty">{content.emptyLabel}</p>
        )}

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
