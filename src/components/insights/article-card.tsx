import Image from 'next/image'
import Link from 'next/link'
import type { ArticleSummary } from '@/content/contracts/insights'
import { formatArticleDate } from '@/lib/i18n/insights'
import type { Locale } from '@/lib/i18n/locales'
import { skipImageOptimization } from '@/lib/media-src'

// One article in the /insights list and under "Related articles": the same
// card as the homepage preview (16:10 cover, category, title, excerpt), plus
// the publication date when there is one.
export function ArticleCard({ article, locale, readLabel, headingLevel = 2 }: { article: ArticleSummary; locale: Locale; readLabel: string; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const date = formatArticleDate(article.publishedAt, locale)
  return (
    <article className="insight-card insight-supporting insight-list-card" data-article={article.slug}>
      <div className="insight-cover">
        <Image
          className="insight-cover-image"
          src={article.cover.src}
          alt={article.cover.alt}
          width={article.cover.width}
          height={article.cover.height}
          sizes="(min-width: 64rem) 30vw, (min-width: 48rem) 45vw, 100vw"
          unoptimized={skipImageOptimization(article.cover.src)}
        />
        {article.demo ? <span className="demo-badge">DEMO</span> : null}
      </div>
      <div className="insight-body">
        <p className="work-category">{article.category}</p>
        {/* The date on its own line: after a long category it used to wrap
            and start with a lone "·". */}
        {date ? <p className="insight-date"><time dateTime={article.publishedAt}>{date}</time></p> : null}
        <Heading className="insight-title">
          <Link className="work-link" href={`/${locale}/insights/${article.slug}`} prefetch={false}>{article.title}</Link>
        </Heading>
        {article.excerpt ? <p className="insight-excerpt">{article.excerpt}</p> : null}
        <span className="work-cue" aria-hidden="true">{readLabel} <span className="work-arrow">→</span></span>
      </div>
    </article>
  )
}
