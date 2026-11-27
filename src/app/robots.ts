import type { MetadataRoute } from 'next'
import { absoluteUrl, isIndexingEnabled } from '@/lib/seo'

// Q02 (PRD 17): before launch (and on every preview) nothing is crawled.
// After launch the studio, content panel and API stay disallowed; access is
// still enforced by sign-in, not by this file.
export default function robots(): MetadataRoute.Robots {
  if (!isIndexingEnabled()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/studio', '/api'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
