import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import { isIndexingEnabled } from './src/lib/indexing'
import { buildContentSecurityPolicy } from './src/lib/security/csp'

const config: NextConfig = {
  agentRules: false, // Preserve the project's approved AGENTS.md verbatim.
  poweredByHeader: false,
  // F01 is a non-public scaffold, not a production website.
  // The P04 lead inbox moved into the CRM menu; old links keep working.
  async redirects() {
    return [
      { source: '/studio/calon-klien', destination: '/studio/crm', permanent: false },
      // An enquiry opens in the CRM side panel now.
      { source: '/studio/crm/:id(\\d{1,19})', destination: '/studio/crm?lihat=:id', permanent: false },
    ]
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        // Q02: noindex until the launch switch; the studio, panel and API never.
        ...(isIndexingEnabled() ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
        // PRD 17 security headers, with the Content-Security-Policy (Q02).
        { key: 'Content-Security-Policy', value: buildContentSecurityPolicy() },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      ],
    }, {
      // Private areas are never indexed, even after launch.
      source: '/(studio|api)/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
    }]
  },
}

const withCms = withPayload(config, { devBundleServerPackages: false })

/**
 * Payload adds `Critical-CH: Sec-CH-Prefers-Color-Scheme` (with Accept-CH and
 * Vary) to every path, so its admin can pick the theme on the server. On the
 * public site that header makes Chrome repeat the first request of every
 * visit (one extra round trip, ~0.6 s on a slow phone connection; found with
 * Lighthouse, 2026-11-29). The public site sets its theme without it, so the
 * hint is kept for the content panel only.
 */
export function scopeClientHints<T extends { source: string; headers: { key: string; value: string }[] }>(entries: T[]): T[] {
  return entries.map((entry) => (entry.headers.some((header) => header.key === 'Critical-CH') ? { ...entry, source: '/studio/konten/:path*' } : entry))
}

const cmsHeaders = withCms.headers
export default {
  ...withCms,
  headers: async () => scopeClientHints(cmsHeaders ? await cmsHeaders() : []),
} satisfies NextConfig
