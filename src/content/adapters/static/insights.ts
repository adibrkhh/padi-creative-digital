import type { ContentLocale } from '../../contracts/content-service'
import { articlesPerPage, type ArticleDetail, type ArticleSummary, type InsightsContentService } from '../../contracts/insights'
import { isDemoContentAllowed } from './demo'
import { demoArticlePillars, demoArticles, expertiseSection } from './homepage'

// Static Insights (P03): in development/staging the four clearly labelled
// DEMO articles from the homepage preview, with a short DEMO body (no
// author, date or advice is invented, as in H08). Production has none:
// /insights shows its empty state until reviewed CMS articles exist.

function demoSummaries(locale: ContentLocale): ArticleSummary[] {
  if (!isDemoContentAllowed()) return []
  return demoArticles(locale).map((article, index) => ({ ...article, categorySlug: demoArticlePillars[index] }))
}

const demoBody = (locale: ContentLocale): ArticleDetail['body'] => locale === 'id'
  ? [
      { kind: 'paragraph', content: [{ kind: 'text', text: 'DEMO · Ini artikel contoh untuk menguji tata letak halaman artikel. Isinya bukan saran dan akan diganti artikel asli yang ditulis dan ditinjau tim PAdi.' }] },
      { kind: 'heading', level: 2, content: [{ kind: 'text', text: 'DEMO · Subjudul contoh' }] },
      { kind: 'paragraph', content: [{ kind: 'text', text: 'Paragraf contoh dengan ' }, { kind: 'text', text: 'teks tebal', bold: true }, { kind: 'text', text: ' dan ' }, { kind: 'text', text: 'teks miring', italic: true }, { kind: 'text', text: '.' }] },
      { kind: 'list', ordered: false, items: [[{ kind: 'text', text: 'Poin contoh pertama' }], [{ kind: 'text', text: 'Poin contoh kedua' }]] },
      { kind: 'quote', content: [{ kind: 'text', text: 'DEMO · Kutipan contoh.' }] },
    ]
  : [
      { kind: 'paragraph', content: [{ kind: 'text', text: 'DEMO · This sample article tests the article page layout. It is not advice and will be replaced by real articles written and reviewed by the PAdi team.' }] },
      { kind: 'heading', level: 2, content: [{ kind: 'text', text: 'DEMO · Sample subheading' }] },
      { kind: 'paragraph', content: [{ kind: 'text', text: 'A sample paragraph with ' }, { kind: 'text', text: 'bold text', bold: true }, { kind: 'text', text: ' and ' }, { kind: 'text', text: 'italic text', italic: true }, { kind: 'text', text: '.' }] },
      { kind: 'list', ordered: false, items: [[{ kind: 'text', text: 'First sample point' }], [{ kind: 'text', text: 'Second sample point' }]] },
      { kind: 'quote', content: [{ kind: 'text', text: 'DEMO · A sample quote.' }] },
    ]

export const staticInsightsContent: InsightsContentService = {
  async listArticles(locale, { category, page = 1 }) {
    const all = demoSummaries(locale)
    const categories = all.length
      ? demoArticlePillars.map((slug) => ({ slug, name: expertiseSection[locale].pillars.find((pillar) => pillar.key === slug)?.title ?? slug }))
      : []
    const filtered = category ? all.filter((article) => article.categorySlug === category) : all
    const totalPages = Math.max(1, Math.ceil(filtered.length / articlesPerPage))
    const current = Math.min(Math.max(1, page), totalPages)
    return { articles: filtered.slice((current - 1) * articlesPerPage, current * articlesPerPage), categories, page: current, totalPages }
  },
  async getArticle(locale, slug) {
    const all = demoSummaries(locale)
    const article = all.find((entry) => entry.slug === slug)
    if (!article) return { kind: 'missing' }
    return {
      kind: 'found',
      article: {
        ...article,
        body: demoBody(locale),
        seo: {},
        alternate: { locale: locale === 'id' ? 'en' : 'id', slug },
        related: all.filter((entry) => entry.slug !== slug).slice(0, 3),
      },
    }
  },
}
