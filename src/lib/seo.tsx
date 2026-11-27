// Q02 (PRD 17): absolute URLs (sitemap, canonical, Open Graph, structured
// data) and the indexing switch (defined in ./indexing for next.config).
import { isIndexingEnabled, siteOrigin } from './indexing'

export { isIndexingEnabled, siteOrigin }

export const absoluteUrl = (path: string, environment?: Record<string, string | undefined>) => new URL(path, `${siteOrigin(environment)}/`).toString()

/**
 * Canonical and hreflang links of a page that exists in both languages under
 * the same path (e.g. '/contact'); '' is the homepage. Each page sets its own,
 * so no page inherits another page's canonical.
 */
export const pageAlternates = (locale: string, path: string) => ({
  canonical: `/${locale}${path}`,
  languages: { id: `/id${path}`, en: `/en${path}`, 'x-default': `/id${path}` },
})

/** schema.org data as a script tag; `<` is escaped so text cannot close the tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
