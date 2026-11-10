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
