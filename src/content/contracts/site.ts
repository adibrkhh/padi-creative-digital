// CMS-independent contracts for site-wide content (PRD 11 footer). Contact
// methods and social accounts come from global site settings later (PRD 12);
// only approved, verified entries may be supplied.
import type { ContentLocale } from './content-service'
import type { ServicePillarKey } from './homepage'

export interface ContactMethod {
  key: 'email' | 'whatsapp'
  label: string
  /** Visible value, e.g. the address or formatted number. */
  value: string
  href: string
}

export interface SocialAccount {
  key: string
  label: string
  href: string
}

export interface SiteFooterContent {
  /** Approved brand description (PRD 03 descriptor). */
  description: string
  navigationLabel: string
  exploreHeading: string
  servicesHeading: string
  contactHeading: string
  socialHeading: string
  /** Service shortcuts: the four PRD 05 pillars. */
  services: { key: ServicePillarKey; title: string }[]
  contactPageLabel: string
  /** Approved contact methods only; empty until configured. */
  contactMethods: ContactMethod[]
  /** Verified social accounts only; the column is omitted when empty. */
  socialAccounts: SocialAccount[]
  /** Development/staging-only PENDING placeholders (never links). */
  pendingContact: string[]
  pendingSocial: string[]
  privacyLabel: string
  termsLabel: string
  /** Template with `{year}`. */
  copyright: string
  backToTopLabel: string
}

/** Brand marks from site settings (C02a); absent → the text wordmark. */
export interface SiteImage {
  src: string
  width: number
  height: number
}

export type LogoSize = 'small' | 'medium' | 'large'

export interface SiteBranding {
  logo?: SiteImage
  /** Header height step; the width always follows the logo's shape. */
  logoSize?: LogoSize
  /** Optional light version for the dark theme. */
  logoDark?: SiteImage
  favicon?: SiteImage
}

export interface SiteContentService {
  getFooter(locale: ContentLocale): Promise<SiteFooterContent>
  getBranding(): Promise<SiteBranding>
}
