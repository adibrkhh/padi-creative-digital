import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleCard } from '@/components/insights/article-card'
import { insightsContent } from '@/content/insights'
import { insightsCopy } from '@/lib/i18n/insights'
import { isLocale, type Locale } from '@/lib/i18n/locales'

// P03 (PRD 10): article index with category filter and pagination, newest
// first. Only published, reviewed language versions are listed.

type Search = { category?: string | string[]; page?: string | string[] }

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function href(locale: Locale, category?: string, page?: number) {
  const search = new URLSearchParams()
  if (category) search.set('category', category)
  if (page && page > 1) search.set('page', String(page))
  const query = search.toString()
  return `/${locale}/insights${query ? `?${query}` : ''}`
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const copy = insightsCopy[locale]
  return {
    title: `${copy.title} · PAdi Creative Digital`,
    description: copy.intro,
    alternates: { canonical: `/${locale}/insights`, languages: { id: '/id/insights', en: '/en/insights', 'x-default': '/id/insights' } },
  }
}

export default async function InsightsPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Search> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const search = await searchParams
  const rawCategory = one(search.category)
  const category = rawCategory && slugPattern.test(rawCategory) ? rawCategory : undefined
  const page = Math.max(1, Number.parseInt(one(search.page) ?? '1', 10) || 1)
  const copy = insightsCopy[locale]
  const listing = await insightsContent.listArticles(locale, { category, page })
  const activeCategory = listing.categories.find((entry) => entry.slug === category)

  return (
    <main id="main-content" className="insights-page site-container">
      <header className="insights-page-header">
        {/* Filtered: "Artikel" above the category name; unfiltered the title says it. */}
        {activeCategory ? <p className="editorial-kicker">{copy.title}</p> : null}
        <h1 className="insights-page-title">{activeCategory ? activeCategory.name : copy.title}</h1>
        <p className="insights-page-intro">{copy.intro}</p>
      </header>

      {/* Shown from the first category on, so the page always offers the
          same "Semua / category" filter (Adi, 2026-11-28). */}
      {listing.categories.length ? (
        <nav className="insights-filter" aria-label={copy.categories}>
          <ul>
            <li><Link href={href(locale)} aria-current={!category ? 'page' : undefined} prefetch={false}>{copy.all}</Link></li>
            {listing.categories.map((entry) => (
              <li key={entry.slug}>
                <Link href={href(locale, entry.slug)} aria-current={category === entry.slug ? 'page' : undefined} prefetch={false}>{entry.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {listing.articles.length ? (
        <div className="insights-list">
          {listing.articles.map((article) => <ArticleCard key={article.key} article={article} locale={locale} readLabel={copy.read} />)}
        </div>
      ) : (
        <div className="insights-empty">
          <p>{category ? copy.emptyCategory : copy.empty}</p>
          {category ? <Link className="editorial-link" href={href(locale)} prefetch={false}>{copy.showAll} <span aria-hidden="true">→</span></Link> : null}
        </div>
      )}

      {listing.totalPages > 1 ? (
        <nav className="insights-pagination" aria-label={copy.pagination}>
          {listing.page > 1 ? <Link href={href(locale, category, listing.page - 1)} rel="prev" prefetch={false}>← {copy.previous}</Link> : <span aria-hidden="true" />}
          <span>{copy.pageOf.replace('{page}', String(listing.page)).replace('{total}', String(listing.totalPages))}</span>
          {listing.page < listing.totalPages ? <Link href={href(locale, category, listing.page + 1)} rel="next" prefetch={false}>{copy.next} →</Link> : <span aria-hidden="true" />}
        </nav>
      ) : null}
    </main>
  )
}
