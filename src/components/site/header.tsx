import Link from 'next/link'
import type { Locale } from '@/lib/i18n/locales'
import { interfaceCopy } from '@/lib/i18n/content'
import { LocaleSwitcher } from './locale-switcher'
import { ThemeSwitcher } from '../theme/theme-switcher'

export function Header({ locale }: { locale: Locale }) {
  const copy = interfaceCopy[locale]
  const home = `/${locale}`
  const navigation = [
    [copy.work, `${home}/work`],
    [copy.expertise, `${home}#expertise`],
    [copy.studio, `${home}#studio`],
    [copy.pricing, `${home}/pricing`],
    [copy.insights, `${home}/insights`],
    [copy.contact, `${home}/contact`],
  ] as const
  const themeLabels = { auto: copy.auto, light: copy.light, dark: copy.dark }

  return (
    <header className="site-header">
      <div className="site-container header-row">
        <Link className="brand-wordmark" href={home} aria-label={`PAdi Creative Digital — ${locale === 'id' ? 'Beranda' : 'Home'}`}>
          <span>PAdi</span>
        </Link>

        <nav className="desktop-navigation" aria-label={copy.navigation}>
          <ul>{navigation.map(([label, href]) => (
            <li key={label}><Link href={href} prefetch={href.includes('#') ? undefined : false}>{label}</Link></li>
          ))}</ul>
        </nav>

        <div className="header-controls">
          <LocaleSwitcher locale={locale} label={copy.language} />
          <ThemeSwitcher labels={themeLabels} groupLabel={copy.theme} />
        </div>

        <details className="mobile-menu">
          <summary>{copy.menu}</summary>
          <div className="mobile-panel">
            <nav className="mobile-navigation" aria-label={copy.navigation}>
              <ul>{navigation.map(([label, href], index) => (
                <li key={label}><Link href={href} prefetch={href.includes('#') ? undefined : false}><span>{label}</span><span aria-hidden="true">0{index + 1}</span></Link></li>
              ))}</ul>
            </nav>
            <div className="mobile-controls">
              <LocaleSwitcher locale={locale} label={copy.language} />
              <ThemeSwitcher labels={themeLabels} groupLabel={copy.theme} />
            </div>
          </div>
        </details>
      </div>
    </header>
  )
}
