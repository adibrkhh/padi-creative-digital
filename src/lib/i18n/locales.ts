export const locales = ['id', 'en'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'id'

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value)
}

export function localizePath(pathname: string, locale: Locale) {
  const segments = pathname.split('/')
  if (segments[1] && isLocale(segments[1])) segments[1] = locale
  else segments.splice(1, 0, locale)
  return segments.join('/') || `/${locale}`
}

/**
 * Where the other language lives. Detail pages (a project, an article) can
 * have another slug, or no version at all, in the other language: their
 * hreflang links say which versions exist. Without one for the target
 * language, the visitor lands on the section's list instead of a 404.
 */
export function targetPath(pathname: string, nextLocale: Locale, alternates: ReadonlyArray<{ hreflang: string; href: string }>) {
  if (!alternates.length) return localizePath(pathname, nextLocale)
  const match = alternates.find((link) => link.hreflang === nextLocale)
  if (match) {
    try {
      return new URL(match.href, 'http://localhost').pathname
    } catch {
      return localizePath(pathname, nextLocale)
    }
  }
  const segments = pathname.split('/').filter(Boolean)
  return localizePath(segments.length > 2 ? `/${segments.slice(0, -1).join('/')}` : pathname, nextLocale)
}
