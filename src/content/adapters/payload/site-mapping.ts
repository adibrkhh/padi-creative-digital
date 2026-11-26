import type { ContactMethod, SiteBranding, SiteFooterContent, SiteImage, SocialAccount } from '../../contracts/site'
import { isMedia, mediaPath, type MediaDoc } from './homepage-mapping'

// Site settings → site contracts (C02a). Pure, unit-tested. Only filled,
// valid entries are mapped (AGENTS rule 4: no invented contact data).

const socialLabels: Record<string, string> = {
  instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', behance: 'Behance', dribbble: 'Dribbble', x: 'X', threads: 'Threads',
}

function image(value: unknown): SiteImage | undefined {
  if (!isMedia(value)) return undefined
  const src = mediaPath(value as MediaDoc)
  return src ? { src, width: (value as MediaDoc).width ?? 240, height: (value as MediaDoc).height ?? 80 } : undefined
}

export function mapBranding(doc: Record<string, unknown> | null): SiteBranding {
  if (!doc) return {}
  const branding: SiteBranding = {}
  const logo = image(doc.logo)
  const logoDark = image(doc.logoDark)
  const favicon = image(doc.favicon)
  if (logo) branding.logo = logo
  if (logo) branding.logoSize = doc.logoSize === 'small' || doc.logoSize === 'large' ? doc.logoSize : 'medium'
  if (logo && logoDark) branding.logoDark = logoDark
  if (favicon) branding.favicon = favicon
  return branding
}

export function mapContacts(doc: Record<string, unknown> | null): { contactMethods: ContactMethod[]; socialAccounts: SocialAccount[] } {
  const contactMethods: ContactMethod[] = []
  const socialAccounts: SocialAccount[] = []
  if (!doc) return { contactMethods, socialAccounts }
  const email = typeof doc.email === 'string' ? doc.email.trim() : ''
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) contactMethods.push({ key: 'email', label: 'Email', value: email, href: `mailto:${email}` })
  const whatsapp = typeof doc.whatsapp === 'string' ? doc.whatsapp.trim() : ''
  const digits = whatsapp.replace(/\D/g, '')
  if (digits.length >= 8) contactMethods.push({ key: 'whatsapp', label: 'WhatsApp', value: whatsapp, href: `https://wa.me/${digits}` })
  for (const [index, entry] of ((Array.isArray(doc.socials) ? doc.socials : []) as Array<{ id?: string; platform?: unknown; url?: unknown }>).entries()) {
    if (typeof entry.platform !== 'string' || typeof entry.url !== 'string' || !/^https:\/\/\S+$/.test(entry.url)) continue
    socialAccounts.push({ key: entry.id ?? `${entry.platform}-${index}`, label: socialLabels[entry.platform] ?? entry.platform, href: entry.url })
  }
  return { contactMethods, socialAccounts }
}

/** Configured entries replace the development PENDING notes of their column. */
export function withContacts(footer: SiteFooterContent, doc: Record<string, unknown> | null): SiteFooterContent {
  const { contactMethods, socialAccounts } = mapContacts(doc)
  return {
    ...footer,
    contactMethods: contactMethods.length ? contactMethods : footer.contactMethods,
    socialAccounts: socialAccounts.length ? socialAccounts : footer.socialAccounts,
    pendingContact: contactMethods.length ? [] : footer.pendingContact,
    pendingSocial: socialAccounts.length ? [] : footer.pendingSocial,
  }
}
