import Image from 'next/image'
import Link from 'next/link'
import type { WorkDetail, WorkMedia } from '@/content/contracts/work'
import type { Locale } from '@/lib/i18n/locales'
import { workCopy } from '@/lib/i18n/work'
import { skipImageOptimization } from '@/lib/media-src'

// P01 (PRD 04): one project as Visual Showcase (media-led) or Case Study
// (challenge, approach, what we did, outcome when filled), with services,
// client (approved only), next project and an inquiry CTA. Videos never
// autoplay with sound: they start muted only when the visitor presses play.
// Shared by /work/[slug] and the studio live preview (P07), so the preview
// shows exactly what the page will show.

function Media({ item, priority = false }: { item: WorkMedia; priority?: boolean }) {
  return (
    <figure className="project-figure">
      {item.kind === 'video' ? (
        <video className="project-media" controls muted playsInline preload="metadata" poster={item.poster} width={item.width} height={item.height}>
          <source src={item.src} type={item.type} />
        </video>
      ) : (
        <Image className="project-media" src={item.src} alt={item.alt} width={item.width} height={item.height} sizes="(min-width: 72rem) 68rem, 100vw"
          // The lead image is the page's largest paint: load it first.
          loading={priority ? 'eager' : undefined}
          preload={priority}
          fetchPriority={priority ? 'high' : undefined}
          unoptimized={skipImageOptimization(item.src)} />
      )}
      {item.caption ? <figcaption>{item.caption}</figcaption> : null}
    </figure>
  )
}

export interface ProjectService { key: string; title: string }

export function ProjectDetail({ project, locale, services }: { project: WorkDetail; locale: Locale; services: ProjectService[] }) {
  const copy = workCopy[locale]
  const [lead, ...rest] = project.gallery
  return (
    <>
      <article>
        <div className="project-container">
          <Link className="article-back" href={`/${locale}/work`} prefetch={false}>← {copy.back}</Link>
          {project.demo ? <p className="legal-draft" role="note">{copy.demoNotice}</p> : null}
          <header className="project-header">
            {project.category ? <p className="editorial-kicker">{project.category}</p> : null}
            <h1 className="article-title project-title">{project.title}</h1>
            {project.summary ? <p className="article-lede">{project.summary}</p> : null}
            {project.client || services.length || project.year ? (
              <dl className="project-facts">
                {project.client ? <div><dt>{copy.client}</dt><dd>{project.client}</dd></div> : null}
                {services.length ? (
                  <div>
                    <dt>{copy.services}</dt>
                    <dd>{services.map((pillar, index) => <span key={pillar.key}>{index ? ', ' : ''}<Link href={`/${locale}/work?service=${pillar.key}`} prefetch={false}>{pillar.title}</Link></span>)}</dd>
                  </div>
                ) : null}
                {project.year ? <div><dt>{copy.year}</dt><dd>{project.year}</dd></div> : null}
              </dl>
            ) : null}
            {project.fullVideoUrl ? (
              <a className="editorial-link project-full-video" href={project.fullVideoUrl} target="_blank" rel="noopener noreferrer">
                {copy.watchFull} <span className="sr-only">{copy.newTab}</span><span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </header>
        </div>

        <div className="project-gallery project-wide">
          {lead ? <div className="project-lead">{project.demo ? <span className="demo-badge">DEMO</span> : null}<Media item={lead} priority /></div> : null}
        </div>

        {project.template === 'case' && project.caseStudy.length ? (
          <div className="project-container project-case">
            {project.caseStudy.map((section) => (
              <section key={section.key} className="project-case-section" aria-labelledby={`case-${section.key}`}>
                <h2 id={`case-${section.key}`}>{copy[section.key]}</h2>
                {section.text.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </section>
            ))}
          </div>
        ) : null}

        {rest.length ? (
          <div className="project-gallery project-wide">
            {rest.map((item, index) => <Media key={index} item={item} />)}
          </div>
        ) : null}
      </article>

      <div className="project-container project-end">
        {project.next ? (
          <Link className="project-next" href={`/${locale}/work/${project.next.slug}`} prefetch={false}>
            <span className="project-next-label">{copy.next}</span>
            <span className="project-next-title">{project.next.title} <span aria-hidden="true">→</span></span>
          </Link>
        ) : null}
        <div className="project-cta">
          <p className="project-cta-heading">{copy.ctaHeading}</p>
          <Link className="hero-cta" href={`/${locale}/contact`} prefetch={false}>{copy.ctaButton}</Link>
        </div>
      </div>
    </>
  )
}
