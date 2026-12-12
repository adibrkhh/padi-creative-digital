import Image from 'next/image'
import Link from 'next/link'
import type { ProjectCard, SelectedWorksContent } from '@/content/contracts/homepage'
import { MediaLightbox } from './media-lightbox'
import { VideoPreview } from './video-preview'
import { skipImageOptimization } from '@/lib/media-src'

// PRD 04: 4–6 featured projects in an editorial asymmetric grid with minimal
// cards (visual, always-visible title and category, optional year). The title
// link covers the card; the sound toggle and the "Watch full" / "View" modal
// buttons sit above it as separate controls. A click anywhere on the picture
// or video opens the same modal (P08 revision, Adi 2026-12-12), so only the
// text below it opens the project page.
export function SelectedWorksSection({ content, locale }: { content: SelectedWorksContent; locale: string }) {
  if (content.projects.length === 0) return null

  return (
    <section className="home-section works-section" id="selected-works" aria-labelledby="works-heading">
      <div className="site-container">
        <header className="works-header">
          <div>
            <p className="editorial-kicker">{content.kicker}</p>
            <h2 className="section-title" id="works-heading">{content.heading}</h2>
          </div>
          <Link className="editorial-link works-header-link" href={`/${locale}${content.viewAllPath}`} prefetch={false}>
            <span className="header-cta-label">{content.viewAllLabel}</span>
            <span className="header-cta-arrow" aria-hidden="true">→</span>
          </Link>
        </header>

        <ul className="works-grid">
          {content.projects.map((project, index) => (
            <SelectedWorkCard key={project.key} project={project} index={index} locale={locale} soundLabel={content.soundLabel} viewProjectLabel={content.viewProjectLabel} lightbox={content} />
          ))}
        </ul>

        <div className="works-footer">
          <Link className="hero-cta" href={`/${locale}${content.viewAllPath}`} prefetch={false}>{content.viewAllLabel}</Link>
        </div>
      </div>
    </section>
  )
}

type LightboxLabels = Pick<SelectedWorksContent, 'watchFullLabel' | 'viewImageLabel' | 'watchFullAriaLabel' | 'viewImageAriaLabel' | 'closeLabel'>

/** One featured project card (also rendered by the studio live preview, P07). */
export function SelectedWorkCard({ project, index, locale, soundLabel, viewProjectLabel, lightbox }: { project: ProjectCard; index: number; locale: string; soundLabel: string; viewProjectLabel: string; lightbox?: LightboxLabels }) {
  return (
    <li className="work-card" data-project={project.slug}>
      <div className="work-media">
        {project.video ? (
          <VideoPreview
            src={project.video.src}
            type={project.video.type}
            poster={project.poster.fromVideo ? undefined : project.poster.src}
            width={project.poster.width}
            height={project.poster.height}
            soundLabel={soundLabel.replace('{title}', project.title)}
          />
        ) : (
          <Image
            className="work-media-asset"
            src={project.poster.src}
            alt={project.poster.alt}
            width={project.poster.width}
            height={project.poster.height}
            sizes="(min-width: 72rem) 50vw, (min-width: 48rem) 50vw, 100vw"
            // SVGs and CMS media (redirected to signed storage URLs) are served as-is.
            unoptimized={skipImageOptimization(project.poster.src)}
          />
        )}
        {project.demo ? <span className="demo-badge">DEMO</span> : null}
        {lightbox ? (
          <MediaLightbox
            title={project.title}
            closeLabel={lightbox.closeLabel}
            coverMedia
            {...(project.video
              ? {
                  media: { kind: 'video', src: project.video.src, type: project.video.type, poster: project.poster.fromVideo ? undefined : project.poster.src, width: project.poster.width, height: project.poster.height },
                  triggerLabel: lightbox.watchFullLabel,
                  triggerAriaLabel: lightbox.watchFullAriaLabel.replace('{title}', project.title),
                }
              : {
                  media: { kind: 'image', src: project.poster.src, alt: project.poster.alt, width: project.poster.width, height: project.poster.height },
                  triggerLabel: lightbox.viewImageLabel,
                  triggerAriaLabel: lightbox.viewImageAriaLabel.replace('{title}', project.title),
                })}
          />
        ) : null}
      </div>
      <div className="work-meta">
        <p className="work-category">
          <span className="work-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          {project.category}
          {project.year ? <span className="work-year"> · {project.year}</span> : null}
        </p>
        <h3 className="work-title">
          <Link className="work-link" href={`/${locale}/work/${project.slug}`} prefetch={false}>{project.title}</Link>
        </h3>
        <span className="work-cue" aria-hidden="true">{viewProjectLabel} <span className="work-arrow">→</span></span>
      </div>
    </li>
  )
}
