import type { ProcessSectionContent } from '@/content/contracts/homepage'

// PRD 08: editorial vertical timeline; every description is always visible.
export function ProcessSection({ content }: { content: ProcessSectionContent }) {
  return (
    <section className="home-section process-section" id="how-we-work" aria-labelledby="process-heading">
      <div className="site-container process-grid">
        <header className="section-heading">
          <p className="editorial-kicker">{content.kicker}</p>
          <h2 className="section-title" id="process-heading">{content.heading}</h2>
        </header>

        <ol className="process-timeline">
          {content.steps.map((step, index) => (
            <li className="process-step" key={step.key} data-step={step.key}>
              <span className="process-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="process-step-title">{step.title}</h3>
                <p className="process-step-description">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
