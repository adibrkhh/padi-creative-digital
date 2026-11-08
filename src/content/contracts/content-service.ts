// CMS-independent vocabulary only; section-specific contracts follow their own PRDs.
export type ContentLocale = 'id' | 'en'
export type ContentId = string
export type Localized<T> = Partial<Record<ContentLocale, T>>

export interface PublishedContent {
  id: ContentId
  locale: ContentLocale
  slug: string
}

export interface ContentService<T extends PublishedContent> {
  findPublishedBySlug(input: { locale: ContentLocale; slug: string }): Promise<T | null>
}
