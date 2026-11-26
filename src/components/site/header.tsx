import Link from 'next/link'
import type { SiteBranding } from '@/content/contracts/site'
import { BrandMark } from './brand-mark'
import type { Locale } from '@/lib/i18n/locales'
import { interfaceCopy } from '@/lib/i18n/content'
import { LocaleSwitcher } from './locale-switcher'
import { ThemeSwitcher } from '../theme/theme-switcher'

export function Header({ locale, branding }: { locale: Locale; branding?: SiteBranding }) {
  const copy = interfaceCopy[locale]
  const home = `/${locale}`
  const contactHref = `${home}/contact`
  const navigation = [
    [copy.work, `${home}/work`],
    [copy.expertise, `${home}#expertise`],
    [copy.studio, `${home}#studio`],
    [copy.pricing, `${home}/pricing`],
    [copy.insights, `${home}/insights`],
    [copy.contact, contactHref],
  ] as const
  const themeLabels = { auto: copy.auto, light: copy.light, dark: copy.dark }

  return (
    <header className="site-header">
      <div className="site-container header-row">
        <BrandMark branding={branding} locale={locale} priority />

        <nav className="desktop-navigation" aria-label={copy.navigation}>
          <ul>{navigation.map(([label, href]) => href === contactHref ? (
            // PRD 02: the single prominent contact CTA closes the desktop navigation.
            <li key={label} className="header-cta-item">
              <Link className="header-cta" href={href} prefetch={false}>
                <span className="header-cta-label">{label}</span><span className="header-cta-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ) : (
            <li key={label}><Link href={href} prefetch={href.includes('#') ? undefined : false}>{label}</Link></li>
          ))}</ul>
        </nav>

        <Link className="header-cta mobile-header-cta" href={contactHref} prefetch={false}>
          <span className="header-cta-label">{copy.contact}</span><span className="header-cta-arrow" aria-hidden="true">→</span>
        </Link>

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
