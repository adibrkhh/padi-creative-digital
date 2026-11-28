import type { ContactMethod, SiteBranding, SiteFooterContent, SiteImage, SocialAccount } from '../../contracts/site'
import { isMedia, mediaPath, type MediaDoc } from './homepage-mapping'
import { formatWhatsAppDisplay, normalizeWhatsApp, whatsappHref } from '../../../domain/crm/phone'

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

// Platforms whose profile address ends in the account name (instagram.com/padi).
const handlePlatforms = new Set(['instagram', 'tiktok', 'x', 'threads', 'youtube', 'behance', 'dribbble'])

/** "@name" from a profile address, when the platform puts the name in the path; otherwise none. */
export function socialHandle(platform: string, url: string): string | undefined {
  if (!handlePlatforms.has(platform)) return undefined
  try {
    const first = new URL(url).pathname.split('/').filter(Boolean)[0] ?? ''
    const name = decodeURIComponent(first).replace(/^@/, '')
    return /^[\w.]{2,40}$/.test(name) ? `@${name}` : undefined
  } catch {
    return undefined
  }
}

export function mapContacts(doc: Record<string, unknown> | null): { contactMethods: ContactMethod[]; socialAccounts: SocialAccount[] } {
  const contactMethods: ContactMethod[] = []
  const socialAccounts: SocialAccount[] = []
  if (!doc) return { contactMethods, socialAccounts }
  const email = typeof doc.email === 'string' ? doc.email.trim() : ''
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) contactMethods.push({ key: 'email', label: 'Email', value: email, href: `mailto:${email}` })
  // Any common spelling (0811…, 62811…, +62 811-…) becomes one international
  // number: shown as +62 811 1003 8368 and linked as wa.me/6281110038368
  // (a leading 0 in the link would not open WhatsApp).
  const whatsapp = typeof doc.whatsapp === 'string' ? normalizeWhatsApp(doc.whatsapp) : null
  // Shown without the plus, as Indonesian brands do (62 811 1003 8368).
  if (whatsapp) contactMethods.push({ key: 'whatsapp', label: 'WhatsApp', value: formatWhatsAppDisplay(whatsapp).replace(/^\+/, ''), href: whatsappHref(whatsapp) })
  for (const [index, entry] of ((Array.isArray(doc.socials) ? doc.socials : []) as Array<{ id?: string; platform?: unknown; url?: unknown }>).entries()) {
    if (typeof entry.platform !== 'string' || typeof entry.url !== 'string' || !/^https:\/\/\S+$/.test(entry.url)) continue
    socialAccounts.push({ key: entry.id ?? `${entry.platform}-${index}`, label: socialLabels[entry.platform] ?? entry.platform, href: entry.url, platform: entry.platform, handle: socialHandle(entry.platform, entry.url) })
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
