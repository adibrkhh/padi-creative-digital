import Image from 'next/image'
import type { StudioSectionContent } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'

// PRD 06: studio-first introduction, both founders represented together with
// small role labels. Only an authentic portrait may be shown; until it exists a
// development-only PENDING slot marks the space (no people imagery).
export function StudioSection({ content }: { content: StudioSectionContent }) {
  const portrait = content.portrait
  return (
    <section className="home-section studio-section" id="studio" aria-labelledby="studio-heading">
      <div className="site-container studio-grid">
        {portrait ? (
          <figure className="studio-portrait">
            {portrait.kind === 'image' ? (
              <Image className="studio-portrait-image" src={portrait.src} alt={portrait.alt} width={portrait.width} height={portrait.height} sizes="(min-width: 72rem) 40vw, 100vw" unoptimized={skipImageOptimization(portrait.src)} />
            ) : (
              <div className="studio-portrait-pending" role="img" aria-label={portrait.label}>
                <span className="studio-pending-badge">PENDING</span>
                <span className="studio-pending-label" aria-hidden="true">{portrait.label}</span>
              </div>
            )}
          </figure>
        ) : null}

        <div className="studio-copy">
          <p className="editorial-kicker">{content.kicker}</p>
          <h2 className="section-title" id="studio-heading">{content.heading}</h2>
          <div className="studio-paragraphs">
            {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <ul className="studio-people">
            {content.people.map((person) => (
              <li className="studio-person" key={person.key}>
                <p className="studio-role">{person.role}</p>
                <h3 className="studio-name">{person.name}</h3>
                <p className="studio-description">{person.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
