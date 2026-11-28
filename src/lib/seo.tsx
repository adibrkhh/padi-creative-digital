// Q02 (PRD 17): absolute URLs (sitemap, canonical, Open Graph, structured
// data) and the indexing switch (defined in ./indexing for next.config).
import { isIndexingEnabled, siteOrigin } from './indexing'

export { isIndexingEnabled, siteOrigin }

export const absoluteUrl = (path: string, environment?: Record<string, string | undefined>) => new URL(path, `${siteOrigin(environment)}/`).toString()

/** schema.org data as a script tag; `<` is escaped so text cannot close the tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
