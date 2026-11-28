import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { cache } from 'react'
import { ArticleBody } from '@/components/insights/article-body'
import { ArticleCard } from '@/components/insights/article-card'
import { insightsContent } from '@/content/insights'
import { formatArticleDate, insightsCopy } from '@/lib/i18n/insights'
import { isLocale, type Locale } from '@/lib/i18n/locales'
import { absoluteUrl, JsonLd } from '@/lib/seo'
import { skipImageOptimization } from '@/lib/media-src'

// P03 (PRD 10): one article: category, title, author and date, cover, the
// structured body and related articles. Each language has its own slug; a
// slug of the other language redirects to this language's version.

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const lookup = cache(async (locale: Locale, slug: string) => (slugPattern.test(slug) ? insightsContent.getArticle(locale, slug) : { kind: 'missing' as const }))

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const result = await lookup(locale, slug)
  if (result.kind !== 'found') return {}
  const { article } = result
  const title = article.seo.title ?? article.title
  const description = article.seo.description ?? (article.excerpt || undefined)
  const languages: Record<string, string> = { [locale]: `/${locale}/insights/${article.slug}` }
  if (article.alternate) languages[article.alternate.locale] = `/${article.alternate.locale}/insights/${article.alternate.slug}`
  languages['x-default'] = languages.id ?? languages[locale]
  return {
    title: `${title} · PAdi Creative Digital`,
    description,
    alternates: { canonical: `/${locale}/insights/${article.slug}`, languages },
    openGraph: { type: 'article', title, description, publishedTime: article.publishedAt, images: [{ url: article.cover.src, width: article.cover.width, height: article.cover.height, alt: article.cover.alt }] },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const result = await lookup(locale, slug)
  if (result.kind === 'redirect') permanentRedirect(`/${locale}/insights/${result.slug}`)
  if (result.kind !== 'found') notFound()
  const { article } = result
  const copy = insightsCopy[locale]
  const date = formatArticleDate(article.publishedAt, locale)
  const meta = [article.author ? `${copy.by} ${article.author}` : null, date].filter(Boolean)

  return (
    <main id="main-content" className="article-page">
      {article.demo ? null : (
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.seo.title ?? article.title,
          description: article.seo.description ?? (article.excerpt || undefined),
          image: absoluteUrl(article.cover.src),
          url: absoluteUrl(`/${locale}/insights/${article.slug}`),
          inLanguage: locale,
          ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
          ...(article.author ? { author: { '@type': 'Person', name: article.author } } : {}),
          ...(article.category ? { articleSection: article.category } : {}),
          publisher: { '@type': 'Organization', name: 'PAdi Creative Digital', url: absoluteUrl(`/${locale}`) },
        }} />
      )}
      <article className="article-container">
        <Link className="article-back" href={`/${locale}/insights`} prefetch={false}>← {copy.back}</Link>
        {article.demo ? <p className="legal-draft" role="note">{copy.demoNotice}</p> : null}
        <header className="article-header">
          {article.category ? (
            <p className="editorial-kicker">
              {article.categorySlug ? <Link href={`/${locale}/insights?category=${article.categorySlug}`} prefetch={false}>{article.category}</Link> : article.category}
            </p>
          ) : null}
          <h1 className="article-title">{article.title}</h1>
          {article.excerpt ? <p className="article-lede">{article.excerpt}</p> : null}
          {meta.length ? (
            <p className="article-meta">
              {article.author ? <span>{copy.by} {article.author}</span> : null}
              {article.author && date ? <span aria-hidden="true"> · </span> : null}
              {date ? <time dateTime={article.publishedAt}>{date}</time> : null}
            </p>
          ) : null}
        </header>
        <figure className="article-cover">
          <Image src={article.cover.src} alt={article.cover.alt} width={article.cover.width} height={article.cover.height} sizes="(min-width: 64rem) 56rem, 100vw" priority unoptimized={skipImageOptimization(article.cover.src)} />
          {article.demo ? <span className="demo-badge">DEMO</span> : null}
        </figure>
        <ArticleBody blocks={article.body} />
      </article>

      {article.related.length ? (
        <section className="article-related site-container" aria-labelledby="related-heading">
          <h2 className="section-title" id="related-heading">{copy.related}</h2>
          <div className="insights-list">
            {article.related.map((entry) => <ArticleCard key={entry.key} article={entry} locale={locale} readLabel={copy.read} headingLevel={3} />)}
          </div>
        </section>
      ) : null}
    </main>
  )
}
