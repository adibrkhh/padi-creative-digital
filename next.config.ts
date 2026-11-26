import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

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
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        // PRD 17 baseline security headers. A full Content-Security-Policy
        // needs nonces for Next/Payload inline scripts and is a follow-up.
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      ],
    }]
  },
}

export default withPayload(config, { devBundleServerPackages: false })
