import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { WorkListCard } from '@/components/work/work-card'
import { servicePillarKeys, type ServicePillarKey } from '@/content/contracts/homepage'
import { homepageContent } from '@/content/homepage'
import { workContent } from '@/content/work'
import { isLocale, type Locale } from '@/lib/i18n/locales'
import { workCopy } from '@/lib/i18n/work'

// P01 (PRD 04): every published project in panel order, with a service
// filter (only services that have projects) and a graceful empty state.

const isPillar = (value: unknown): value is ServicePillarKey => (servicePillarKeys as readonly unknown[]).includes(value)
const href = (locale: Locale, service?: string) => `/${locale}/work${service ? `?service=${service}` : ''}`

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const copy = workCopy[locale]
  return { title: `${copy.title} · PAdi Creative Digital`, description: copy.intro, alternates: { canonical: `/${locale}/work`, languages: { id: '/id/work', en: '/en/work', 'x-default': '/id/work' } } }
}

export default async function WorkPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ service?: string | string[] }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const raw = (await searchParams).service
  const service = isPillar(Array.isArray(raw) ? raw[0] : raw) ? ((Array.isArray(raw) ? raw[0] : raw) as ServicePillarKey) : undefined
  const copy = workCopy[locale]
  const [projects, expertise] = await Promise.all([workContent.listProjects(locale), homepageContent.getExpertiseSection(locale)])
  const used = new Set(projects.flatMap((project) => project.services))
  const filters = expertise.pillars.filter((pillar) => used.has(pillar.key))
  const shown = service ? projects.filter((project) => project.services.includes(service)) : projects
  const active = filters.find((pillar) => pillar.key === service)

  return (
    <main id="main-content" className="insights-page work-page site-container">
      <header className="insights-page-header">
        {active ? <p className="editorial-kicker">{copy.title}</p> : null}
        <h1 className="insights-page-title">{active ? active.title : copy.title}</h1>
        <p className="insights-page-intro">{copy.intro}</p>
      </header>

      {filters.length > 1 ? (
        <nav className="insights-filter" aria-label={copy.filters}>
          <ul>
            <li><Link href={href(locale)} aria-current={!service ? 'page' : undefined} prefetch={false}>{copy.all}</Link></li>
            {filters.map((pillar) => (
              <li key={pillar.key}><Link href={href(locale, pillar.key)} aria-current={service === pillar.key ? 'page' : undefined} prefetch={false}>{pillar.title}</Link></li>
            ))}
          </ul>
        </nav>
      ) : null}

      {shown.length ? (
        <ul className="work-list">
          {shown.map((project) => <WorkListCard key={project.key} project={project} locale={locale} viewLabel={copy.view} />)}
        </ul>
      ) : (
        <div className="insights-empty">
          <p>{service ? copy.emptyFilter : copy.empty}</p>
          {service ? <Link className="editorial-link" href={href(locale)} prefetch={false}>{copy.showAll} <span aria-hidden="true">→</span></Link> : null}
        </div>
      )}
    </main>
  )
}
