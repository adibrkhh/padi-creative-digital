import type { ContentLocale } from '../../contracts/content-service'
import type { ArticleBlock, ArticleCategoryLink, ArticleInline, ArticleSummary } from '../../contracts/insights'
import { articleShowable } from '../../../domain/content/article'
import { altText, cardImage, isMedia } from './homepage-mapping'

// P03: Payload documents and Lexical rich text -> CMS-neutral article shapes.
// Pure functions (unit-tested). Unknown node types are dropped, links are
// limited to safe schemes, and images need a Media file.

type Node = { type?: string; [key: string]: unknown }
type Doc = Record<string, unknown>

// Lexical text format bits.
const BOLD = 1
const ITALIC = 2
const UNDERLINE = 8

/** Only web, mail and phone links, or paths on this site. */
export function safeHref(raw: unknown): { href: string; external: boolean } | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (!value) return null
  if (value.startsWith('/') && !value.startsWith('//')) return { href: value, external: false }
  if (value.startsWith('#')) return { href: value, external: false }
  try {
    const url = new URL(value)
    if (url.protocol === 'http:' || url.protocol === 'https:') return { href: url.toString(), external: true }
    if (url.protocol === 'mailto:' || url.protocol === 'tel:') return { href: value, external: false }
  } catch {
    return null
  }
  return null
}

function internalHref(doc: unknown, relationTo: unknown, locale: ContentLocale): string | null {
  const slug = doc && typeof doc === 'object' ? (doc as { slug?: unknown }).slug : undefined
  if (typeof slug !== 'string' || !slug) return null
  if (relationTo === 'articles') return `/${locale}/insights/${slug}`
  if (relationTo === 'projects') return `/${locale}/work/${slug}`
  return null
}

function inlines(children: unknown, locale: ContentLocale, link?: { href: string; external: boolean }): ArticleInline[] {
  if (!Array.isArray(children)) return []
  const result: ArticleInline[] = []
  for (const child of children as Node[]) {
    if (child.type === 'text' && typeof child.text === 'string') {
      const format = typeof child.format === 'number' ? child.format : 0
      result.push({
        kind: 'text',
        text: child.text,
        ...(format & BOLD ? { bold: true } : {}),
        ...(format & ITALIC ? { italic: true } : {}),
        ...(format & UNDERLINE ? { underline: true } : {}),
        ...(link ? { href: link.href, external: link.external } : {}),
      })
    } else if (child.type === 'linebreak') {
      result.push({ kind: 'break' })
    } else if (child.type === 'link' || child.type === 'autolink') {
      const fields = (child.fields ?? {}) as { linkType?: string; url?: unknown; doc?: { relationTo?: unknown; value?: unknown } }
      const internal = fields.linkType === 'internal' ? internalHref(fields.doc?.value, fields.doc?.relationTo, locale) : null
      const target = internal ? { href: internal, external: false } : safeHref(fields.url)
      // An unsafe or broken link keeps its text without the link.
      result.push(...inlines(child.children, locale, target ?? undefined))
    } else if (Array.isArray(child.children)) {
      result.push(...inlines(child.children, locale, link))
    }
  }
  return result
}

const hasText = (content: ArticleInline[]) => content.some((part) => part.kind === 'text' && part.text.trim())

function listItems(node: Node, locale: ContentLocale): ArticleInline[][] {
  const items: ArticleInline[][] = []
  for (const item of (Array.isArray(node.children) ? node.children : []) as Node[]) {
    const own = inlines((item.children as Node[] | undefined)?.filter((child) => child.type !== 'list'), locale)
    if (hasText(own)) items.push(own)
    // Nested lists are flattened into the same list (simple, readable on phones).
    for (const nested of ((item.children as Node[] | undefined) ?? []).filter((child) => child.type === 'list')) items.push(...listItems(nested, locale))
  }
  return items
}

/** Lexical rich text -> article blocks. */
export function mapRichText(value: unknown, locale: ContentLocale): ArticleBlock[] {
  const root = (value as { root?: Node } | null | undefined)?.root
  const nodes = Array.isArray(root?.children) ? (root.children as Node[]) : []
  const blocks: ArticleBlock[] = []
  for (const node of nodes) {
    switch (node.type) {
      case 'paragraph': {
        const content = inlines(node.children, locale)
        if (hasText(content)) blocks.push({ kind: 'paragraph', content })
        break
      }
      case 'heading': {
        const content = inlines(node.children, locale)
        if (hasText(content)) blocks.push({ kind: 'heading', level: node.tag === 'h3' ? 3 : 2, content })
        break
      }
      case 'quote': {
        const content = inlines(node.children, locale)
        if (hasText(content)) blocks.push({ kind: 'quote', content })
        break
      }
      case 'list': {
        const items = listItems(node, locale)
        if (items.length) blocks.push({ kind: 'list', ordered: node.listType === 'number', items })
        break
      }
      case 'upload': {
        const media = node.value
        if (isMedia(media) && media.mimeType?.startsWith('image/')) {
          const image = cardImage(media)
          if (image) blocks.push({ kind: 'image', src: image.src, alt: altText(media, locale), width: image.width ?? 1600, height: image.height ?? 1000 })
        }
        break
      }
      case 'horizontalrule':
        blocks.push({ kind: 'rule' })
        break
      default:
        break
    }
  }
  return blocks
}

const categoryOf = (doc: Doc): ArticleCategoryLink | null => {
  const category = doc.category
  if (!category || typeof category !== 'object') return null
  const { slug, name } = category as { slug?: unknown; name?: unknown }
  return typeof slug === 'string' && typeof name === 'string' && name.trim() ? { slug, name } : null
}

/** A published document -> list card, or null when this language version may not be shown. */
export function mapArticleSummary(doc: Doc, locale: ContentLocale, { requireReviewed = true }: { requireReviewed?: boolean } = {}): ArticleSummary | null {
  if (!articleShowable(doc, { requireReviewed }) || !isMedia(doc.cover)) return null
  const cover = cardImage(doc.cover)
  if (!cover) return null
  const title = String(doc.title)
  const category = categoryOf(doc)
  return {
    key: String(doc.id),
    slug: String(doc.slug),
    title,
    excerpt: typeof doc.excerpt === 'string' ? doc.excerpt : '',
    category: category?.name ?? '',
    categorySlug: category?.slug,
    author: typeof doc.author === 'string' && doc.author.trim() ? doc.author : undefined,
    publishedAt: typeof doc.publishedAt === 'string' ? doc.publishedAt : undefined,
    cover: { src: cover.src, alt: altText(doc.cover, locale) || title, width: cover.width ?? 1600, height: cover.height ?? 1000 },
    demo: false,
  }
}

