// P03 Insights pages (PRD 10): CMS-neutral shapes, so the article pages never
// see Payload or Lexical types (AGENTS rule 8). The Payload adapter maps its
// rich text into these blocks; another CMS would do the same.
import type { ContentLocale } from './content-service'
import type { ArticleTeaser } from './homepage'

/** A run of text inside a block; links are already checked (http/https, mailto, tel or site-relative). */
export type ArticleInline =
  | { kind: 'text'; text: string; bold?: boolean; italic?: boolean; underline?: boolean; href?: string; external?: boolean }
  | { kind: 'break' }

export type ArticleBlock =
  | { kind: 'paragraph'; content: ArticleInline[] }
  | { kind: 'heading'; level: 2 | 3; content: ArticleInline[] }
  | { kind: 'list'; ordered: boolean; items: ArticleInline[][] }
  | { kind: 'quote'; content: ArticleInline[] }
  | { kind: 'image'; src: string; alt: string; width: number; height: number }
  | { kind: 'rule' }

export interface ArticleSummary extends ArticleTeaser {
  categorySlug?: string
  author?: string
  /** ISO date of publication. */
  publishedAt?: string
}

export interface ArticleCategoryLink {
  slug: string
  name: string
}

export interface InsightsListing {
  articles: ArticleSummary[]
  categories: ArticleCategoryLink[]
  page: number
  totalPages: number
}

export interface ArticleDetail extends ArticleSummary {
  body: ArticleBlock[]
  seo: { title?: string; description?: string }
  /** The same article in the other language, when that version is published and reviewed. */
  alternate?: { locale: ContentLocale; slug: string }
  related: ArticleSummary[]
}

export type ArticleLookup =
  | { kind: 'found'; article: ArticleDetail }
  /** The slug belongs to the other language's version: send the visitor to this language's slug. */
  | { kind: 'redirect'; slug: string }
  | { kind: 'missing' }

export interface InsightsContentService {
  listArticles(locale: ContentLocale, options: { category?: string; page?: number }): Promise<InsightsListing>
  getArticle(locale: ContentLocale, slug: string): Promise<ArticleLookup>
}

export const articlesPerPage = 9
