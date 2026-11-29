import { describe, expect, it } from 'vitest'
import { buildContentSecurityPolicy } from '../../src/lib/security/csp'

const directive = (policy: string, name: string) => policy.split('; ').find((part) => part.startsWith(`${name} `)) ?? ''

describe('Content-Security-Policy (Q02)', () => {
  it('keeps scripts, frames and connections on this site in production', () => {
    const policy = buildContentSecurityPolicy({ NODE_ENV: 'production', VERCEL_ENV: 'production' })
    expect(directive(policy, 'default-src')).toBe("default-src 'self'")
    expect(directive(policy, 'script-src')).not.toMatch(/unsafe-eval|https:/)
    expect(directive(policy, 'connect-src')).toBe("connect-src 'self'")
    expect(directive(policy, 'object-src')).toBe("object-src 'none'")
    expect(directive(policy, 'frame-ancestors')).toBe("frame-ancestors 'self'")
    expect(directive(policy, 'form-action')).toBe("form-action 'self'")
    expect(directive(policy, 'base-uri')).toBe("base-uri 'self'")
    expect(policy).toContain('upgrade-insecure-requests')
    expect(policy).not.toContain('vercel.live')
    // Only the two video players a project may embed (after a click).
    expect(directive(policy, 'frame-src')).toBe("frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com")
  })

  it('allows media from the private R2 storage the media route redirects to', () => {
    const policy = buildContentSecurityPolicy({ NODE_ENV: 'production' })
    expect(directive(policy, 'img-src')).toContain('https://*.r2.cloudflarestorage.com')
    expect(directive(policy, 'media-src')).toContain('https://*.r2.cloudflarestorage.com')
  })

  it('adds the Vercel toolbar on previews and dev-server needs in development only', () => {
    expect(directive(buildContentSecurityPolicy({ NODE_ENV: 'production', VERCEL_ENV: 'preview' }), 'script-src')).toContain('https://vercel.live')
    const dev = buildContentSecurityPolicy({ NODE_ENV: 'development' })
    expect(directive(dev, 'script-src')).toContain("'unsafe-eval'")
    expect(directive(dev, 'connect-src')).toContain('ws:')
    expect(dev).not.toContain('upgrade-insecure-requests')
    // A local production build on plain http is not upgraded either.
    expect(buildContentSecurityPolicy({ NODE_ENV: 'production' })).not.toContain('upgrade-insecure-requests')
  })
})
