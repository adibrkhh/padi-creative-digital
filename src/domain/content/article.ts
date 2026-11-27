// Article rules (C03b, PRD 10/12), free of Payload and Next.js so they are
// unit-tested and shared by the CMS hook, the homepage mapping and the
// translation assist.

/** A Lexical rich-text value as stored by Payload (only what we read). */
export interface RichTextNode {
  type?: string
  text?: string
  children?: RichTextNode[]
  [key: string]: unknown
}
export interface RichTextValue {
  root?: RichTextNode
}

export interface ArticleDraft {
  title?: unknown
  excerpt?: unknown
  body?: unknown
  cover?: unknown
  category?: unknown
  slug?: unknown
  reviewed?: unknown
}

const filled = (value: unknown) => typeof value === 'string' && value.trim().length > 0

/** Every text node of a rich-text value, in reading order. */
export function richTextNodes(value: unknown): RichTextNode[] {
  const root = (value as RichTextValue | null | undefined)?.root
  if (!root || typeof root !== 'object') return []
  const found: RichTextNode[] = []
  const walk = (node: RichTextNode) => {
    if (node.type === 'text' && typeof node.text === 'string') found.push(node)
    if (Array.isArray(node.children)) node.children.forEach(walk)
  }
  walk(root)
  return found
}

/** Plain text of a rich-text value (for emptiness checks and word counts). */
export function richTextPlain(value: unknown): string {
  return richTextNodes(value).map((node) => node.text).join(' ').replace(/\s+/g, ' ').trim()
}

/**
 * A copy of a rich-text value with each text node replaced, in order
 * (translation keeps headings, lists, links and formatting as they are).
 */
export function replaceRichTextTexts<T>(value: T, texts: readonly string[]): T {
  const copy = JSON.parse(JSON.stringify(value)) as T
  richTextNodes(copy).forEach((node, index) => {
    if (typeof texts[index] === 'string') node.text = texts[index]
  })
  return copy
}

export type PublishProblem = { path: string; message: string }

/** What still blocks publishing the (Indonesian) version; empty = ready. */
export function articleReadyToPublish(article: ArticleDraft): PublishProblem[] {
  const problems: PublishProblem[] = []
  if (!filled(article.title)) problems.push({ path: 'title', message: 'Isi judul versi Indonesia sebelum menerbitkan.' })
  if (!filled(article.excerpt)) problems.push({ path: 'excerpt', message: 'Isi ringkasan versi Indonesia sebelum menerbitkan.' })
  if (!richTextPlain(article.body)) problems.push({ path: 'body', message: 'Isi artikel versi Indonesia masih kosong.' })
  if (!article.cover) problems.push({ path: 'cover', message: 'Pilih gambar sampul sebelum menerbitkan.' })
  if (!article.category) problems.push({ path: 'category', message: 'Pilih kategori sebelum menerbitkan.' })
  if (article.reviewed !== true) problems.push({ path: 'reviewed', message: 'Baca ulang versi Indonesia, lalu centang "Sudah ditinjau" sebelum menerbitkan.' })
  return problems
}

/**
 * Whether an article may be shown in a language: the version is filled
 * (title, slug, body, cover) and a person ticked "reviewed" for it (an
 * unreviewed machine translation never reaches visitors). An editor's
 * draft preview (C04) skips only the "reviewed" requirement.
 */
export function articleShowable(article: ArticleDraft, { requireReviewed = true }: { requireReviewed?: boolean } = {}): boolean {
  return filled(article.title) && filled(article.slug) && (!requireReviewed || article.reviewed === true) && Boolean(article.cover) && Boolean(richTextPlain(article.body))
}
