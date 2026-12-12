import 'server-only'
import type { ContentLocale } from '../../contracts/content-service'
import type { WorkCard, WorkContentService } from '../../contracts/work'
import { publishedOrDraft } from './preview'
import { mapWorkCard, mapWorkDetail } from './work-mapping'

// Payload adapter for the Work pages (P01). Visitor access only: published
// projects, and the client name only for a published, approved client (the
// Clients read rule). Fields left empty in English fall back to the
// Indonesian text, so /en lists the same projects as /id (Adi, 2026-12-12).
// Cached with the homepage tag.

async function payload() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

const loadProjects = publishedOrDraft('cms-work-list', async (draft, locale: ContentLocale) => {
  const cms = await payload()
  // Preview (C04): every project's latest draft, including unpublished ones.
  const result = await cms.find({ collection: 'projects', locale, fallbackLocale: 'id', draft, depth: 1, limit: 200, sort: 'order', ...(draft ? {} : { where: { _status: { equals: 'published' } } }), overrideAccess: draft })
  return result.docs as unknown as Array<Record<string, unknown>>
})

const loadProject = publishedOrDraft('cms-work-project', async (draft, locale: ContentLocale, slug: string) => {
  const cms = await payload()
  const result = await cms.find({ collection: 'projects', locale, fallbackLocale: 'id', draft, depth: 2, limit: 1, where: draft ? { slug: { equals: slug } } : { and: [{ _status: { equals: 'published' } }, { slug: { equals: slug } }] }, overrideAccess: draft })
  return (result.docs[0] ?? null) as unknown as Record<string, unknown> | null
})

const cards = (docs: Array<Record<string, unknown>>, locale: ContentLocale) =>
  docs.map((doc) => mapWorkCard(doc, locale)).filter((card): card is WorkCard => Boolean(card))

/** CMS-backed Work pages; the static adapter (DEMO in development) only while no project is published in this language. */
export function createPayloadWorkContent(fallback: WorkContentService): WorkContentService {
  return {
    async listProjects(locale) {
      try {
        const list = cards(await loadProjects(locale), locale)
        return list.length ? list : fallback.listProjects(locale)
      } catch {
        return fallback.listProjects(locale)
      }
    },
    async getProject(locale, slug) {
      try {
        const doc = await loadProject(locale, slug)
        if (!doc) return fallback.getProject(locale, slug)
        const list = cards(await loadProjects(locale), locale)
        const index = list.findIndex((card) => card.slug === slug)
        const next = list.length > 1 && index >= 0 ? list[(index + 1) % list.length] : undefined
        const project = mapWorkDetail(doc, locale, next ? { slug: next.slug, title: next.title } : undefined)
        if (!project) return { kind: 'missing' }
        // The other language's version, when it is published and complete (for
        // the language switcher and hreflang; never a link to a missing page).
        const other: ContentLocale = locale === 'id' ? 'en' : 'id'
        const translated = cards(await loadProjects(other), other).some((card) => card.slug === slug)
        return { kind: 'found', project: translated ? { ...project, alternate: { locale: other, slug } } : project }
      } catch {
        return fallback.getProject(locale, slug)
      }
    },
  }
}
