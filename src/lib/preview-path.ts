// C04: the page a draft preview may open. Only paths of the public site in
// one of its languages: never another host, the studio or the API (no open
// redirect through the preview links).
const allowed = /^\/(id|en)(\/[A-Za-z0-9\-._~%/]*)?(\?[A-Za-z0-9\-._~%=&]*)?(#[A-Za-z0-9\-._~%]*)?$/

export function safePreviewPath(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null
  const value = raw.trim()
  if (value.length > 300 || value.includes('//') || value.includes('\\') || !allowed.test(value)) return null
  return value
}

/** The studio link that opens `path` as a draft preview. */
export const previewLink = (path: string) => `/studio/pratinjau?path=${encodeURIComponent(path)}`

/** The panel's locale code as a site language ('en' or 'id'). */
export const previewLocale = (locale: unknown) => (locale === 'en' ? 'en' : 'id')

/**
 * A redirect to a path on this same host. Relative on purpose: the URL of a
 * request can name an internal host (e.g. localhost behind a proxy), and a
 * redirect there would lose the visitor's cookies.
 */
export const sameHostRedirect = (path: string) => new Response(null, { status: 307, headers: { Location: path, 'Cache-Control': 'no-store' } })
