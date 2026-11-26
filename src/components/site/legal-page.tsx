import type { LegalDocument } from '@/lib/i18n/legal'

// P04 legal page layout: draft notice first, then numbered sections.
export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <main id="main-content" className="legal-page site-container">
      <p className="legal-draft" role="note">{document.draftNotice}</p>
      <h1 className="legal-title">{document.title}</h1>
      <p className="legal-updated">{document.updated}</p>
      <ol className="legal-sections">
        {document.sections.map((section) => (
          <li key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </li>
        ))}
      </ol>
    </main>
  )
}
