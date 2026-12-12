import Image from 'next/image'
import Link from 'next/link'
import { VideoPreview } from '@/components/home/video-preview'
import { MediaLightbox } from '@/components/home/media-lightbox'
import type { WorkCard } from '@/content/contracts/work'
import type { Locale } from '@/lib/i18n/locales'
import { workCopy } from '@/lib/i18n/work'
import { skipImageOptimization } from '@/lib/media-src'

// Adi (2026-11-30, preview): one project in a /work format group. Video
// cards are portrait and play their muted clip while in view (poster under
// reduced motion), with a sound pill and "Watch full": the uploaded video
// in a full-screen player, or the original video in a new tab when linked;
// photo and design cards show the poster with "View +" (large image in a
// modal). A click anywhere on the media does the same as that button (P08
// revision, Adi 2026-12-12); only the title opens the project page.

const sizes = { video: '(min-width: 64rem) 20vw, (min-width: 48rem) 33vw, 50vw', photo: '(min-width: 64rem) 33vw, 50vw', design: '(min-width: 64rem) 25vw, (min-width: 48rem) 33vw, 50vw' }

export function WorkFormatCard({ project, locale, index }: { project: WorkCard; locale: Locale; index: number }) {
  const copy = workCopy[locale]
  // A video-only project always shows its clip (it has no picture, P08).
  const clip = project.format === 'video' || project.poster.fromVideo ? project.video : undefined
  return (
    <li className="work-card work-format-card" data-project={project.slug}>
      <div className="work-media">
        {clip ? (
          <VideoPreview
            src={clip.src}
            type={clip.type}
            poster={project.poster.fromVideo ? undefined : project.poster.src}
            width={project.poster.width}
            height={project.poster.height}
            soundLabel={project.title}
            soundText={{ off: copy.soundOff, on: copy.soundOn, title: project.title }}
          />
        ) : (
          <Image
            className="work-media-asset"
            src={project.poster.src}
            alt={project.poster.alt}
            width={project.poster.width}
            height={project.poster.height}
            sizes={sizes[project.format]}
            unoptimized={skipImageOptimization(project.poster.src)}
          />
        )}
        {project.demo ? <span className="demo-badge">DEMO</span> : null}
        {clip && project.fullVideoUrl ? (
          <a className="work-media-open" href={project.fullVideoUrl} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" />
        ) : null}
        {clip && project.fullVideoUrl ? (
          <a className="work-watch-full" href={project.fullVideoUrl} target="_blank" rel="noopener noreferrer">
            {copy.watchFull}
            <span className="sr-only"> · {project.title} {copy.newTab}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : clip ? (
          <MediaLightbox
            title={project.title}
            media={{ kind: 'video', src: clip.src, type: clip.type, poster: project.poster.fromVideo ? undefined : project.poster.src, width: project.poster.width, height: project.poster.height }}
            triggerLabel={copy.watchFull}
            triggerAriaLabel={`${copy.watchFull} · ${project.title}`}
            triggerClassName="work-watch-full"
            closeLabel={copy.close}
            coverMedia
          />
        ) : (
          <MediaLightbox
            title={project.title}
            media={{ kind: 'image', src: project.poster.src, alt: project.poster.alt, width: project.poster.width, height: project.poster.height }}
            triggerLabel={copy.viewImage}
            triggerAriaLabel={copy.viewImageAria.replace('{title}', project.title)}
            closeLabel={copy.close}
            coverMedia
          />
        )}
      </div>
      <div className="work-meta">
        <h3 className="work-title">
          <Link className="work-link" href={`/${locale}/work/${project.slug}`} prefetch={false}>{project.title}</Link>
        </h3>
        <span className="work-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        {project.category ? (
          <p className="work-category">
            {project.category}
            {project.year ? <span className="work-year"> · {project.year}</span> : null}
          </p>
        ) : null}
      </div>
    </li>
  )
}
