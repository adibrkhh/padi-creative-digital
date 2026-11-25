'use client'

import { useEffect, useMemo, useState } from 'react'
import type { GuideSection } from './guide-content'

// Searchable help centre (Panduan): filter as you type, like the help search
// in common admin apps. Sections open by default when they match a search.
export function GuideBrowser({ sections, faq, glossary }: {
  sections: GuideSection[]
  faq: { q: string; a: string }[]
  glossary: { term: string; meaning: string }[]
}) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const matches = (text: string) => !needle || text.toLowerCase().includes(needle)

  const visibleSections = useMemo(
    () => sections.filter((section) => matches([section.title, section.summary, section.where, ...section.steps.flatMap((step) => [step.title, ...step.items]), ...(section.tips ?? [])].join(' '))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sections, needle],
  )
  const visibleFaq = faq.filter((item) => matches(`${item.q} ${item.a}`))
  const visibleGlossary = glossary.filter((item) => matches(`${item.term} ${item.meaning}`))
  const nothing = !visibleSections.length && !visibleFaq.length && !visibleGlossary.length

  // "Cara pakai halaman ini" links point at /studio/panduan#<section>: open
  // that section and bring it into view (also when the hash changes later).
  useEffect(() => {
    const reveal = () => {
      const target = window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null
      if (!target) return
      if (target instanceof HTMLDetailsElement) target.open = true
      target.scrollIntoView({ block: 'start' })
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [])

  return (
    <div className="studio-grid">
      <label className="studio-field studio-guide-search">
        Cari di panduan
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="mis. password, publikasikan, peran" />
      </label>

      {!needle ? (
        <nav className="studio-card studio-guide-toc" aria-label="Daftar isi panduan">
          <p className="studio-kicker">Daftar isi</p>
          <ul>
            {sections.map((section) => <li key={section.id}><a className="studio-link" href={`#${section.id}`}>{section.title}</a></li>)}
            <li><a className="studio-link" href="#faq">Pertanyaan umum</a></li>
            <li><a className="studio-link" href="#istilah">Istilah</a></li>
          </ul>
        </nav>
      ) : null}

      {nothing ? <p className="studio-card studio-muted">Tidak ada hasil untuk &ldquo;{query}&rdquo;. Coba kata lain, misalnya &ldquo;akun&rdquo; atau &ldquo;draf&rdquo;.</p> : null}

      {visibleSections.map((section) => (
        <details key={section.id} id={section.id} className="studio-card studio-disclosure studio-guide-section" open={Boolean(needle) || section.id === 'mulai'}>
          <summary className="studio-role-summary">
            <span className="studio-card-title">{section.title}</span>
          </summary>
          <div className="studio-grid">
            <p className="studio-muted">{section.where}{section.needs ? <> · Izin yang dibutuhkan: {section.needs}</> : null}</p>
            <p>{section.summary}</p>
            {section.steps.map((step) => (
              <div key={step.title} className="studio-guide-steps">
                <h3>{step.title}</h3>
                <ol>{step.items.map((item) => <li key={item}>{item}</li>)}</ol>
              </div>
            ))}
            {section.tips?.length ? (
              <div className="studio-guide-tips">
                <h3>Tips</h3>
                <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
              </div>
            ) : null}
          </div>
        </details>
      ))}

      {visibleFaq.length ? (
        <section id="faq" className="studio-card studio-grid" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="studio-card-title">Pertanyaan umum</h2>
          <dl className="studio-guide-faq">
            {visibleFaq.map((item) => (
              <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>
            ))}
          </dl>
        </section>
      ) : null}

      {visibleGlossary.length ? (
        <section id="istilah" className="studio-card studio-grid" aria-labelledby="glossary-heading">
          <h2 id="glossary-heading" className="studio-card-title">Istilah</h2>
          <dl className="studio-guide-glossary">
            {visibleGlossary.map((item) => (
              <div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  )
}
