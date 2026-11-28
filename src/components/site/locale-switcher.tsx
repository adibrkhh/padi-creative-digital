'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, type MouseEvent } from 'react'
import { localizePath, targetPath, type Locale } from '@/lib/i18n/locales'

function rememberLocale(nextLocale: Locale) {
  window.localStorage.setItem('padi-locale', nextLocale)
  document.cookie = `padi-locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`
}

function pageAlternates() {
  return [...document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')]
    .map((link) => ({ hreflang: link.getAttribute('hreflang') ?? '', href: link.getAttribute('href') ?? '' }))
    .filter((link) => link.hreflang !== 'x-default' && link.href)
}

export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname()
  const group = useRef<HTMLDivElement>(null)

  // After hydration, point each link at the page's real language version
  // (also for "open in new tab"). The server-rendered href is the fallback.
  useEffect(() => {
    const alternates = pageAlternates()
    group.current?.querySelectorAll<HTMLAnchorElement>('a[hreflang]').forEach((link) => {
      link.setAttribute('href', targetPath(pathname, link.hreflang as Locale, alternates))
    })
  }, [pathname])

  function changeLocale(event: MouseEvent<HTMLAnchorElement>, nextLocale: Locale) {
    rememberLocale(nextLocale)
    // Read the page's language versions again at click time (metadata can
    // arrive after hydration).
    event.currentTarget.href = `${targetPath(pathname, nextLocale, pageAlternates())}${window.location.hash}`
  }

  return (
    <div className="control-group" role="group" aria-label={label} ref={group}>
      {(['id', 'en'] as const).map((option) => (
        // A document navigation is intentional: each localized root document
        // must set html.lang and run the blocking theme bootstrap before paint.
        <a
          className="control-option"
          href={localizePath(pathname, option)}
          hrefLang={option}
          lang={option}
          key={option}
          aria-current={locale === option ? 'page' : undefined}
          onClick={(event) => changeLocale(event, option)}
        >
          {option}
        </a>
      ))}
    </div>
  )
}
