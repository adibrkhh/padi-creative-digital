import type { MetadataRoute } from 'next'
import { insightsContent } from '@/content/insights'
import { workContent } from '@/content/work'
import { locales, type Locale } from '@/lib/i18n/locales'
import { absoluteUrl } from '@/lib/seo'

// Q02 (PRD 17): every public page in both languages with its alternates,
// plus published projects and reviewed articles. DEMO entries never appear.
export const revalidate = 3600

const pages = ['', '/work', '/insights', '/pricing', '/contact', '/privacy', '/terms']

const alternates = (path: string) => ({
  languages: { ...Object.fromEntries(locales.map((locale) => [locale, absoluteUrl(`/${locale}${path}`)])), 'x-default': absoluteUrl(`/id${path}`) },
})

async function articleEntries(locale: Locale): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []
  for (let page = 1; page <= 50; page += 1) {
    const listing = await insightsContent.listArticles(locale, { page })
    for (const article of listing.articles) {
      if (!article.demo) entries.push({ url: absoluteUrl(`/${locale}/insights/${article.slug}`), lastModified: article.publishedAt ? new Date(article.publishedAt) : undefined })
    }
    if (page >= listing.totalPages) break
  }
  return entries
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = locales.flatMap((locale) => pages.map((path) => ({ url: absoluteUrl(`/${locale}${path}`), alternates: alternates(path) })))
  const dynamic = await Promise.all(
    locales.map(async (locale) => {
      const [projects, articles] = await Promise.all([workContent.listProjects(locale), articleEntries(locale)])
      return [...projects.filter((project) => !project.demo).map((project) => ({ url: absoluteUrl(`/${locale}/work/${project.slug}`) })), ...articles]
    }),
  )
  return [...fixed, ...dynamic.flat()]
}
