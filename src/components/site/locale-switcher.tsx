'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { MouseEvent } from 'react'
import { localizePath, type Locale } from '@/lib/i18n/locales'

function rememberLocale(nextLocale: Locale) {
  window.localStorage.setItem('padi-locale', nextLocale)
  document.cookie = `padi-locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`
}

export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname()
  const router = useRouter()

  function changeLocale(event: MouseEvent<HTMLAnchorElement>, nextLocale: Locale) {
    rememberLocale(nextLocale)
    if (window.location.hash) {
      event.preventDefault()
      router.push(`${localizePath(pathname, nextLocale)}${window.location.hash}`)
    }
  }

  return (
    <div className="control-group" role="group" aria-label={label}>
      {(['id', 'en'] as const).map((option) => (
        <Link
          className="control-option"
          href={localizePath(pathname, option)}
          hrefLang={option}
          lang={option}
          key={option}
          aria-current={locale === option ? 'page' : undefined}
          onClick={(event) => changeLocale(event, option)}
        >
          {option}
        </Link>
      ))}
    </div>
  )
}
