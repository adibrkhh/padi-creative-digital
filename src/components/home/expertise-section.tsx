'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { ExpertiseSectionContent, ServicePillarKey } from '@/content/contracts/homepage'

// PRD 05: four accordion rows, all closed initially, at most one expanded.
// Follows the WAI-ARIA accordion pattern: heading > button[aria-expanded]
// controlling a labelled region; Arrow/Home/End move focus between headers.
export function ExpertiseSection({ content, locale }: { content: ExpertiseSectionContent; locale: string }) {
  const [openKey, setOpenKey] = useState<ServicePillarKey | null>(null)
  const baseId = useId()
  const sectionRef = useRef<HTMLElement>(null)

  // Marks the accordion as interactive once React has hydrated it; clicks that
  // land on the server-rendered buttons before hydration are not handled.
  useEffect(() => {
    sectionRef.current?.setAttribute('data-hydrated', '')
  }, [])

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = content.pillars.length - 1
    const target = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last }[event.key]
    if (target === undefined) return
    event.preventDefault()
    document.getElementById(`${baseId}-trigger-${target}`)?.focus()
  }

  return (
    <section className="home-section expertise-section" id="expertise" aria-labelledby="expertise-heading" ref={sectionRef}>
      <div className="site-container expertise-grid">
        <header className="section-heading">
          <p className="editorial-kicker">{content.kicker}</p>
          <h2 className="section-title" id="expertise-heading">{content.heading}</h2>
        </header>

        <div className="expertise-list">
          {content.pillars.map((pillar, index) => {
            const open = openKey === pillar.key
            const triggerId = `${baseId}-trigger-${index}`
            const panelId = `${baseId}-panel-${index}`
            return (
              <div className="expertise-item" data-pillar={pillar.key} data-open={open || undefined} key={pillar.key}>
                <h3 className="expertise-heading">
                  <button
                    className="expertise-trigger"
                    id={triggerId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenKey(open ? null : pillar.key)}
                    onKeyDown={(event) => moveFocus(event, index)}
                  >
                    <span className="expertise-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span className="expertise-title">{pillar.title}</span>
                    <span className="expertise-icon" aria-hidden="true" />
                  </button>
                </h3>
                <div className="expertise-panel" id={panelId} role="region" aria-labelledby={triggerId} hidden={!open}>
                  <p className="expertise-summary">{pillar.summary}</p>
                  <ul className="expertise-services">
                    {pillar.services.map((service) => <li key={service.key}>{service.title}</li>)}
                  </ul>
                  <a className="editorial-link expertise-pricing-link" href={`/${locale}/pricing#${pillar.key}`}>
                    <span className="header-cta-label">{content.pricingLinkLabel}</span>
                    <span className="header-cta-arrow" aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
