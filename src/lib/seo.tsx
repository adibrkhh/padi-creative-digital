import { resolveAppUrl } from './env/payload'

// Q02 (PRD 17): site origin for absolute URLs (sitemap, canonical, Open
// Graph, structured data) and the launch switch for search indexing.

/** The public origin: APP_URL, the Vercel preview URL, or localhost in development. */
export function siteOrigin(environment: Record<string, string | undefined> = process.env): string {
  return (resolveAppUrl(environment) ?? 'http://localhost:3000').replace(/\/+$/, '')
}

/**
 * Search engines may index the site only on the Production deployment and
 * only once SITE_INDEXING=1 is set at launch (Adi's approval). Everywhere
 * else (previews, staging, before launch) every page says noindex and
 * robots.txt disallows everything.
 */
export function isIndexingEnabled(environment: Record<string, string | undefined> = process.env): boolean {
  return environment.VERCEL_ENV === 'production' && environment.SITE_INDEXING === '1'
}

export const absoluteUrl = (path: string, environment?: Record<string, string | undefined>) => new URL(path, `${siteOrigin(environment)}/`).toString()

/** schema.org data as a script tag; `<` is escaped so text cannot close the tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
