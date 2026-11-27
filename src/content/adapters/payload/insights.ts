import 'server-only'
import { unstable_cache } from 'next/cache'
import type { Where } from 'payload'
import type { ContentLocale } from '../../contracts/content-service'
import { articlesPerPage, type ArticleSummary, type InsightsContentService } from '../../contracts/insights'
import { homepageContentTag } from '../../cache-tags'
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

const visible: Where[] = [{ _status: { equals: 'published' } }, { reviewed: { equals: true } }]

const loadListing = unstable_cache(
  async (locale: ContentLocale, category: string, page: number) => {
    const cms = await payload()
    const where: Where = { and: [...visible, ...(category ? [{ 'category.slug': { equals: category } }] : [])] }
    const [articles, categories] = await Promise.all([
      cms.find({ collection: 'articles', locale, fallbackLocale: false, draft: false, depth: 1, limit: articlesPerPage, page, sort: '-publishedAt', where, overrideAccess: false }),
      cms.find({ collection: 'article-categories', locale, fallbackLocale: false, depth: 0, limit: 50, sort: '_order', overrideAccess: false }),
    ])
    return {
      docs: articles.docs as unknown as Array<Record<string, unknown>>,
      totalPages: articles.totalPages,
      page: articles.page ?? page,
      categories: categories.docs as unknown as Array<Record<string, unknown>>,
    }
  },
  ['cms-insights-listing'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

// Which categories have at least one visible article in this language.
const loadUsedCategories = unstable_cache(
  async (locale: ContentLocale) => {
    const cms = await payload()
    const result = await cms.find({ collection: 'articles', locale, fallbackLocale: false, draft: false, depth: 0, limit: 500, pagination: false, select: { category: true }, where: { and: visible }, overrideAccess: false })
    return [...new Set(result.docs.map((doc) => String((doc as { category?: unknown }).category ?? '')).filter(Boolean))]
  },
  ['cms-insights-categories'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

const loadArticle = unstable_cache(
  async (locale: ContentLocale, slug: string) => {
    const cms = await payload()
    const other: ContentLocale = locale === 'id' ? 'en' : 'id'
    const find = (lang: ContentLocale) =>
      cms.find({ collection: 'articles', locale: lang, fallbackLocale: false, draft: false, depth: 2, limit: 1, where: { and: [...visible, { slug: { equals: slug } }] }, overrideAccess: false })
    const own = (await find(locale)).docs[0] as unknown as Record<string, unknown> | undefined
    if (!own) {
      // A slug of the other language (e.g. after switching language on an
      // article page): send the visitor to this language's version if it exists.
      const foreign = (await find(other)).docs[0] as unknown as Record<string, unknown> | undefined
      if (!foreign) return null
      const translated = await cms.findByID({ collection: 'articles', id: foreign.id as number, locale, fallbackLocale: false, draft: false, depth: 0, overrideAccess: false }).catch(() => null)
      const translatedSlug = translated && (translated as { reviewed?: unknown }).reviewed === true ? (translated as { slug?: unknown }).slug : null
      return typeof translatedSlug === 'string' && translatedSlug ? { redirect: translatedSlug } : null
    }
    const alternateDoc = await cms.findByID({ collection: 'articles', id: own.id as number, locale: other, fallbackLocale: false, draft: false, depth: 1, overrideAccess: false }).catch(() => null)
    const categoryId = own.category && typeof own.category === 'object' ? (own.category as { id?: unknown }).id : undefined
    const relatedWhere: Where = { and: [...visible, { id: { not_equals: own.id } }, ...(categoryId ? [{ category: { equals: categoryId } }] : [])] }
    let related = (await cms.find({ collection: 'articles', locale, fallbackLocale: false, draft: false, depth: 1, limit: 3, sort: '-publishedAt', where: relatedWhere, overrideAccess: false })).docs as unknown as Array<Record<string, unknown>>
    if (related.length < 3 && categoryId) {
      // Fill up with the latest articles from other categories.
      const more = await cms.find({ collection: 'articles', locale, fallbackLocale: false, draft: false, depth: 1, limit: 3, sort: '-publishedAt', where: { and: [...visible, { id: { not_in: [own.id, ...related.map((doc) => doc.id)] } }] }, overrideAccess: false })
      related = [...related, ...(more.docs as unknown as Array<Record<string, unknown>>)].slice(0, 3)
    }
    return { own, alternate: alternateDoc as unknown as Record<string, unknown> | null, related }
  },
  ['cms-insights-article'],
  { tags: [homepageContentTag], revalidate: 3600 },
)

const summaries = (docs: Array<Record<string, unknown>>, locale: ContentLocale) =>
  docs.map((doc) => mapArticleSummary(doc, locale)).filter((summary): summary is ArticleSummary => Boolean(summary))

/** CMS-backed Insights; uses the static adapter (DEMO in development) only when the CMS has no reviewed article in this language. */
export function createPayloadInsightsContent(fallback: InsightsContentService): InsightsContentService {
  return {
    async listArticles(locale, { category, page = 1 }) {
      try {
        const current = Math.max(1, Math.floor(page) || 1)
        const [listing, used] = await Promise.all([loadListing(locale, category ?? '', current), loadUsedCategories(locale)])
        if (!used.length) return fallback.listArticles(locale, { category, page })
        const categories = listing.categories
          .filter((doc) => used.includes(String(doc.id)) && typeof doc.name === 'string' && doc.name.trim() && typeof doc.slug === 'string')
          .map((doc) => ({ slug: String(doc.slug), name: String(doc.name) }))
        return { articles: summaries(listing.docs, locale), categories, page: listing.page, totalPages: Math.max(1, listing.totalPages) }
      } catch {
        return fallback.listArticles(locale, { category, page })
      }
    },
    async getArticle(locale, slug) {
      try {
        const loaded = await loadArticle(locale, slug)
        if (!loaded) return fallback.getArticle(locale, slug)
        if ('redirect' in loaded) return loaded.redirect ? { kind: 'redirect', slug: loaded.redirect } : { kind: 'missing' }
        const summary = mapArticleSummary(loaded.own, locale)
        if (!summary) return { kind: 'missing' }
        const other: ContentLocale = locale === 'id' ? 'en' : 'id'
        const alternate = loaded.alternate ? mapArticleSummary(loaded.alternate, other) : null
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
            related: summaries(loaded.related, locale),
          },
        }
      } catch {
        return fallback.getArticle(locale, slug)
      }
    },
  }
}
