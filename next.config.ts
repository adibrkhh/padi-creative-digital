import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const config: NextConfig = {
  agentRules: false, // Preserve the project's approved AGENTS.md verbatim.
  poweredByHeader: false,
  // F01 is a non-public scaffold, not a production website.
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]
  },
}

export default withPayload(config, { devBundleServerPackages: false })
