import Image from 'next/image'
import Link from 'next/link'
import type { WorkCard } from '@/content/contracts/work'
import type { Locale } from '@/lib/i18n/locales'
import { skipImageOptimization } from '@/lib/media-src'

// One project on /work: poster, category (and year), title and a "view"
// cue; the title link covers the card. No video autoplay in the list.
export function WorkListCard({ project, locale, viewLabel }: { project: WorkCard; locale: Locale; viewLabel: string }) {
  return (
    <li className="work-card work-list-card" data-project={project.slug}>
      <div className="work-media">
        <Image
          className="work-media-asset"
          src={project.poster.src}
          alt={project.poster.alt}
          width={project.poster.width}
          height={project.poster.height}
          sizes="(min-width: 64rem) 30vw, 50vw"
          unoptimized={skipImageOptimization(project.poster.src)}
        />
        {project.demo ? <span className="demo-badge">DEMO</span> : null}
      </div>
      <div className="work-meta">
        <p className="work-category">
          {project.category}
          {project.year ? <span className="work-year"> · {project.year}</span> : null}
        </p>
        <h2 className="work-title">
          <Link className="work-link" href={`/${locale}/work/${project.slug}`} prefetch={false}>{project.title}</Link>
        </h2>
        <span className="work-cue" aria-hidden="true">{viewLabel} <span className="work-arrow">→</span></span>
      </div>
    </li>
  )
}
