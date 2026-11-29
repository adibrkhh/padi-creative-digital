import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import type { WorkMedia } from '@/content/contracts/work'
import { homepageContent } from '@/content/homepage'
import { workContent } from '@/content/work'
import { isLocale, type Locale } from '@/lib/i18n/locales'
import { workCopy } from '@/lib/i18n/work'
import { absoluteUrl, JsonLd } from '@/lib/seo'
import { skipImageOptimization } from '@/lib/media-src'
import { ExternalVideo } from '@/components/work/external-video'
import { ContactIcon } from '@/components/site/contact-icon'

// P01 (PRD 04): one project as Visual Showcase (media-led) or Case Study
// (challenge, approach, what we did, outcome when filled), with services,
// client (approved only), next project and an inquiry CTA. Videos never
// autoplay with sound: they start muted only when the visitor presses play.

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const lookup = cache(async (locale: Locale, slug: string) => (slugPattern.test(slug) ? workContent.getProject(locale, slug) : { kind: 'missing' as const }))

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const result = await lookup(locale, slug)
  if (result.kind !== 'found') return {}
  const { project } = result
  const title = project.seo.title ?? project.title
  const description = project.seo.description ?? project.summary
  // hreflang lists only the language versions that exist.
  const languages: Record<string, string> = { [locale]: `/${locale}/work/${project.slug}` }
  if (project.alternate) languages[project.alternate.locale] = `/${project.alternate.locale}/work/${project.alternate.slug}`
  languages['x-default'] = languages.id ?? languages[locale]
  return {
    title: `${title} · PAdi Creative Digital`,
    description,
    alternates: { canonical: `/${locale}/work/${project.slug}`, languages },
    openGraph: { title, description, images: [{ url: project.poster.src, width: project.poster.width, height: project.poster.height, alt: project.poster.alt }] },
  }
}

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

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const result = await lookup(locale, slug)
  if (result.kind !== 'found') notFound()
  const { project } = result
  const copy = workCopy[locale]
  const expertise = await homepageContent.getExpertiseSection(locale)
  const services = expertise.pillars.filter((pillar) => project.services.includes(pillar.key))
  const [lead, ...rest] = project.gallery

  return (
    <main id="main-content" className="project-page">
      {project.demo ? null : (
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.seo.description ?? project.summary,
          image: absoluteUrl(project.poster.src),
          url: absoluteUrl(`/${locale}/work/${project.slug}`),
          inLanguage: locale,
          ...(project.year ? { dateCreated: project.year } : {}),
          creator: { '@type': 'Organization', name: 'PAdi Creative Digital', url: absoluteUrl(`/${locale}`) },
        }} />
      )}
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
          </header>
        </div>

        <div className="project-gallery project-wide">
          {project.externalVideo ? (
            // The video takes the lead place, behind the project's own image.
            <div className="project-lead">
              {project.demo ? <span className="demo-badge">DEMO</span> : null}
              <ExternalVideo video={project.externalVideo} poster={project.poster} projectTitle={project.title} labels={{ play: copy.playVideo, title: copy.videoTitle, note: copy.videoNote, watchFull: copy.watchFull, newTab: copy.newTab }} />
            </div>
          ) : null}
          {lead && !(project.externalVideo && lead.kind === 'image' && lead.src === project.poster.src) ? (
            <div className="project-lead">{project.demo && !project.externalVideo ? <span className="demo-badge">DEMO</span> : null}<Media item={lead} priority={!project.externalVideo} /></div>
          ) : null}
        </div>

        {project.socialLinks.length ? (
          <div className="project-container project-social">
            <p className="project-social-label">{copy.seeOn}</p>
            <ul className="project-social-links">
              {project.socialLinks.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    <ContactIcon name={link.platform} />
                    {link.label} <span aria-hidden="true">↗</span>
                    <span className="sr-only"> {copy.newTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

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
    </main>
  )
}
