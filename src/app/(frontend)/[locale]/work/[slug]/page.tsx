import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { ProjectDetail } from '@/components/work/project-detail'
import { homepageContent } from '@/content/homepage'
import { workContent } from '@/content/work'
import { isLocale, type Locale } from '@/lib/i18n/locales'
import { absoluteUrl, JsonLd } from '@/lib/seo'

// P01 (PRD 04): one project page; the body is shared with the studio live
// preview (P07) in src/components/work/project-detail.tsx.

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
    // A video-only project has no picture: the site's default share image is used.
    openGraph: { title, description, ...(project.poster.fromVideo ? {} : { images: [{ url: project.poster.src, width: project.poster.width, height: project.poster.height, alt: project.poster.alt }] }) },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const result = await lookup(locale, slug)
  if (result.kind !== 'found') notFound()
  const { project } = result
  const expertise = await homepageContent.getExpertiseSection(locale)
  const services = expertise.pillars.filter((pillar) => project.services.includes(pillar.key)).map(({ key, title }) => ({ key, title }))

  return (
    <main id="main-content" className="project-page">
      {project.demo ? null : (
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.seo.description ?? project.summary,
          ...(project.poster.fromVideo ? {} : { image: absoluteUrl(project.poster.src) }),
          url: absoluteUrl(`/${locale}/work/${project.slug}`),
          inLanguage: locale,
          ...(project.year ? { dateCreated: project.year } : {}),
          creator: { '@type': 'Organization', name: 'PAdi Creative Digital', url: absoluteUrl(`/${locale}`) },
        }} />
      )}
      <ProjectDetail project={project} locale={locale} services={services} />
    </main>
  )
}
