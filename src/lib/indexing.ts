import { resolveAppUrl } from './env/payload'

// Q02: the public origin and the launch switch for search indexing, shared
// by page metadata, robots.txt, the sitemap and the X-Robots-Tag header.
// No JSX here: next.config.ts imports it.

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
