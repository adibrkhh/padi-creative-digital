import Image from 'next/image'
import type { SiteBranding } from '@/content/contracts/site'
import type { Locale } from '@/lib/i18n/locales'
import { HomeLink } from './home-link'

// Header/footer brand (C02a): the logo from site settings, with an optional
// light version for the dark theme; the "PAdi" wordmark until a logo is set.
export function BrandMark({ branding, locale, priority = false }: { branding?: SiteBranding; locale: Locale; priority?: boolean }) {
  const home = `/${locale}`
  const label = `PAdi Creative Digital — ${locale === 'id' ? 'Beranda' : 'Home'}`
  const logo = branding?.logo
  if (!logo) {
    return (
      <HomeLink className="brand-wordmark" href={home} label={label}>
        <span>PAdi</span>
      </HomeLink>
    )
  }
  const dark = branding?.logoDark
  return (
    <HomeLink className={`brand-wordmark brand-logo-link brand-logo-${branding?.logoSize ?? 'medium'}${dark ? ' has-dark-logo' : ''}`} href={home} label={label}>
      <Image className="brand-logo brand-logo-light" src={logo.src} alt="" width={logo.width} height={logo.height} unoptimized loading={priority ? 'eager' : undefined} preload={priority} />
      {dark ? <Image className="brand-logo brand-logo-dark" src={dark.src} alt="" width={dark.width} height={dark.height} unoptimized /> : null}
    </HomeLink>
  )
}
