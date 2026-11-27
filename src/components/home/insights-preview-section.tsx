import Image from 'next/image'
import Link from 'next/link'
import type { ArticleTeaser, InsightsPreviewContent } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'

// PRD 10: one main and up to three supporting featured articles in manual
// order (Adi, 2026-11-25); missing slots collapse and the section is omitted
// when there are none.
export function InsightsPreviewSection({ content, locale }: { content: InsightsPreviewContent; locale: string }) {
  const [main, ...supporting] = content.articles.slice(0, 4)
  if (!main) return null

  const card = (article: ArticleTeaser, variant: 'main' | 'supporting') => (
    <article className={`insight-card insight-${variant}`} data-article={article.slug}>
      <div className="insight-cover">
        <Image
          className="insight-cover-image"
          src={article.cover.src}
          alt={article.cover.alt}
          width={article.cover.width}
          height={article.cover.height}
          sizes={variant === 'main' ? '(min-width: 48rem) 55vw, 100vw' : '(min-width: 48rem) 33vw, 100vw'}
          unoptimized={skipImageOptimization(article.cover.src)}
        />
        {article.demo ? <span className="demo-badge">DEMO</span> : null}
      </div>
      <div className="insight-body">
        <p className="work-category">{article.category}</p>
        <h3 className="insight-title">
          <Link className="work-link" href={`/${locale}/insights/${article.slug}`} prefetch={false}>{article.title}</Link>
        </h3>
        <p className="insight-excerpt">{article.excerpt}</p>
        <span className="work-cue" aria-hidden="true">{content.readLabel} <span className="work-arrow">→</span></span>
      </div>
    </article>
  )

  return (
    <section className="home-section insights-section" id="insights" aria-labelledby="insights-heading">
      <div className="site-container">
        <header className="works-header">
          <div>
            <p className="editorial-kicker">{content.kicker}</p>
            <h2 className="section-title" id="insights-heading">{content.heading}</h2>
          </div>
          <Link className="editorial-link" href={`/${locale}/insights`} prefetch={false}>
            <span className="header-cta-label">{content.viewAllLabel}</span>
            <span className="header-cta-arrow" aria-hidden="true">→</span>
          </Link>
        </header>

        <div className="insights-grid">
          {card(main, 'main')}
          {supporting.length > 0 ? (
            <div className="insights-supporting">
              {supporting.map((article) => <div key={article.key}>{card(article, 'supporting')}</div>)}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
