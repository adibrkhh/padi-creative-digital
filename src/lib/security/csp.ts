// Q02 (PRD 17): Content-Security-Policy. Scripts, styles, frames and
// connections come from this site only; images and video also from the
// private R2 storage the media route redirects to. Next.js and Payload emit
// inline bootstrap scripts, so script-src keeps 'unsafe-inline' (no nonces:
// they would force every page to render on each request); the policy still
// blocks scripts from other sites, plugins, framing by other sites, foreign
// form targets and <base> hijacking. Vercel previews add the Vercel toolbar.

type Env = Record<string, string | undefined>

export function buildContentSecurityPolicy(environment: Env = process.env): string {
  const development = environment.NODE_ENV === 'development'
  const preview = environment.VERCEL_ENV === 'preview'
  // Signed R2 URLs: <bucket>.<account>.r2.cloudflarestorage.com or path-style.
  const storage = 'https://*.r2.cloudflarestorage.com'
  const vercel = preview ? ['https://vercel.live'] : []
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", ...(development ? ["'unsafe-eval'"] : []), ...vercel],
    'style-src': ["'self'", "'unsafe-inline'", ...vercel],
    'img-src': ["'self'", 'data:', 'blob:', storage, ...vercel, ...(preview ? ['https://vercel.com'] : [])],
    'media-src': ["'self'", 'blob:', storage],
    'font-src': ["'self'", 'data:', ...(preview ? ['https://vercel.live', 'https://assets.vercel.com'] : [])],
    'connect-src': ["'self'", ...(development ? ['ws:'] : []), ...vercel, ...(preview ? ['wss://ws-us3.pusher.com'] : [])],
    // Project videos (preview 2026-11-29): only these two players, loaded
    // after the visitor presses play.
    'frame-src': ["'self'", 'https://www.youtube-nocookie.com', 'https://player.vimeo.com', ...vercel],
    'worker-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'self'"],
  }
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(' ')}`)
  // Vercel always serves HTTPS; local production builds run on plain http.
  if (environment.VERCEL_ENV) policy.push('upgrade-insecure-requests')
  return policy.join('; ')
}
