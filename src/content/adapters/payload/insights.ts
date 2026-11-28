import 'server-only'
import type { Where } from 'payload'
import type { ContentLocale } from '../../contracts/content-service'
import { articlesPerPage, type ArticleSummary, type InsightsContentService } from '../../contracts/insights'
import { isPayloadPreview, publishedOrDraft } from './preview'
import { mapArticleSummary, mapRichText } from './insights-mapping'

// Payload adapter for the Insights pages (P03). Visitor access only
// (overrideAccess false): published articles, and per language only versions
// a person marked reviewed. No locale fallback: an English page never shows
// Indonesian text. Cached with the homepage tag, which every article or
// category change refreshes.

async function payload() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

// Published and reviewed versions only; an editor's preview (C04) sees every
// latest draft, reviewed or not.
const visibleFor = (draft: boolean): Where[] => (draft ? [] : [{ _status: { equals: 'published' } }, { reviewed: { equals: true } }])

const loadListing = publishedOrDraft('cms-insights-listing',
  async (draft, locale: ContentLocale, category: string, page: number) => {
    const cms = await payload()
    const where: Where = { and: [...visibleFor(draft), ...(category ? [{ 'category.slug': { equals: category } }] : [])] }
    const [articles, categories] = await Promise.all([
      cms.find({ collection: 'articles', locale, fallbackLocale: false, draft, depth: 1, limit: articlesPerPage, page, sort: '-publishedAt', where, overrideAccess: draft }),
      cms.find({ collection: 'article-categories', locale, fallbackLocale: false, depth: 0, limit: 50, sort: '_order', overrideAccess: false }),
    ])
    return {
      docs: articles.docs as unknown as Array<Record<string, unknown>>,
      totalPages: articles.totalPages,
      page: articles.page ?? page,
      categories: categories.docs as unknown as Array<Record<string, unknown>>,
    }
  },
)

// Whether any article is visible in this language, and which categories
// have one. (An article without a category used to count as "none", so the
// page fell back to the DEMO articles.)
const loadUsedCategories = publishedOrDraft('cms-insights-categories', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  const result = await cms.find({ collection: 'articles', locale, fallbackLocale: false, draft, depth: 0, limit: 500, pagination: false, select: { category: true }, where: { and: visibleFor(draft) }, overrideAccess: draft })
  return {
    any: result.docs.length > 0,
    categories: [...new Set(result.docs.map((doc) => String((doc as { category?: unknown }).category ?? '')).filter(Boolean))],
  }
})

const loadArticle = publishedOrDraft('cms-insights-article',
  async (draft, locale: ContentLocale, slug: string) => {
    const visible = visibleFor(draft)
    const cms = await payload()
    const other: ContentLocale = locale === 'id' ? 'en' : 'id'
    const find = (lang: ContentLocale) =>
      cms.find({ collection: 'articles', locale: lang, fallbackLocale: false, draft, depth: 2, limit: 1, where: { and: [...visible, { slug: { equals: slug } }] }, overrideAccess: draft })
    const own = (await find(locale)).docs[0] as unknown as Record<string, unknown> | undefined
    if (!own) {
      // A slug of the other language (e.g. after switching language on an
      // article page): send the visitor to this language's version if it exists.
      const foreign = (await find(other)).docs[0] as unknown as Record<string, unknown> | undefined
      if (!foreign) return null
      const translated = await cms.findByID({ collection: 'articles', id: foreign.id as number, locale, fallbackLocale: false, draft, depth: 0, overrideAccess: draft }).catch(() => null)
      const translatedSlug = translated && (draft || (translated as { reviewed?: unknown }).reviewed === true) ? (translated as { slug?: unknown }).slug : null
      return typeof translatedSlug === 'string' && translatedSlug ? { redirect: translatedSlug } : null
    }
    const alternateDoc = await cms.findByID({ collection: 'articles', id: own.id as number, locale: other, fallbackLocale: false, draft, depth: 1, overrideAccess: draft }).catch(() => null)
    const categoryId = own.category && typeof own.category === 'object' ? (own.category as { id?: unknown }).id : undefined
    const relatedWhere: Where = { and: [...visible, { id: { not_equals: own.id } }, ...(categoryId ? [{ category: { equals: categoryId } }] : [])] }
    let related = (await cms.find({ collection: 'articles', locale, fallbackLocale: false, draft, depth: 1, limit: 3, sort: '-publishedAt', where: relatedWhere, overrideAccess: draft })).docs as unknown as Array<Record<string, unknown>>
    if (related.length < 3 && categoryId) {
      // Fill up with the latest articles from other categories.
      const more = await cms.find({ collection: 'articles', locale, fallbackLocale: false, draft, depth: 1, limit: 3, sort: '-publishedAt', where: { and: [...visible, { id: { not_in: [own.id, ...related.map((doc) => doc.id)] } }] }, overrideAccess: draft })
      related = [...related, ...(more.docs as unknown as Array<Record<string, unknown>>)].slice(0, 3)
    }
    return { own, alternate: alternateDoc as unknown as Record<string, unknown> | null, related }
  },
)

const summaries = (docs: Array<Record<string, unknown>>, locale: ContentLocale, requireReviewed: boolean) =>
  docs.map((doc) => mapArticleSummary(doc, locale, { requireReviewed })).filter((summary): summary is ArticleSummary => Boolean(summary))

/** CMS-backed Insights; uses the static adapter (DEMO in development) only when the CMS has no reviewed article in this language. */
export function createPayloadInsightsContent(fallback: InsightsContentService): InsightsContentService {
  return {
    async listArticles(locale, { category, page = 1 }) {
      try {
        const requireReviewed = !(await isPayloadPreview())
        const current = Math.max(1, Math.floor(page) || 1)
        const [listing, used] = await Promise.all([loadListing(locale, category ?? '', current), loadUsedCategories(locale)])
        if (!used.any) return fallback.listArticles(locale, { category, page })
        const categories = listing.categories
          .filter((doc) => used.categories.includes(String(doc.id)) && typeof doc.name === 'string' && doc.name.trim() && typeof doc.slug === 'string')
          .map((doc) => ({ slug: String(doc.slug), name: String(doc.name) }))
        return { articles: summaries(listing.docs, locale, requireReviewed), categories, page: listing.page, totalPages: Math.max(1, listing.totalPages) }
      } catch {
        return fallback.listArticles(locale, { category, page })
      }
    },
    async getArticle(locale, slug) {
      try {
        const requireReviewed = !(await isPayloadPreview())
        const loaded = await loadArticle(locale, slug)
        if (!loaded) return fallback.getArticle(locale, slug)
        if ('redirect' in loaded) return loaded.redirect ? { kind: 'redirect', slug: loaded.redirect } : { kind: 'missing' }
        const summary = mapArticleSummary(loaded.own, locale, { requireReviewed })
        if (!summary) return { kind: 'missing' }
        const other: ContentLocale = locale === 'id' ? 'en' : 'id'
        const alternate = loaded.alternate ? mapArticleSummary(loaded.alternate, other, { requireReviewed }) : null
        const seo = (loaded.own.seo ?? {}) as { title?: unknown; description?: unknown }
        return {
          kind: 'found',
          article: {
            ...summary,
            body: mapRichText(loaded.own.body, locale),
            seo: {
              title: typeof seo.title === 'string' && seo.title.trim() ? seo.title : undefined,
              description: typeof seo.description === 'string' && seo.description.trim() ? seo.description : undefined,
            },
            alternate: alternate ? { locale: other, slug: alternate.slug } : undefined,
            related: summaries(loaded.related, locale, requireReviewed),
          },
        }
      } catch {
        return fallback.getArticle(locale, slug)
      }
    },
  }
}
