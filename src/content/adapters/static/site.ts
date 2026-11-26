// Static site-wide content adapter (PRD 11 footer) used until CMS global
// settings exist (PRD 12). Labels drafted 2026-11-25 (client-focused
// Indonesian), pending Adi's review. Contact methods and social accounts are
// not approved yet, so none is supplied; development/staging show PENDING text.
import type { ContentLocale } from '../../contracts/content-service'
import type { SiteContentService, SiteFooterContent } from '../../contracts/site'
import { isDemoContentAllowed } from './demo'
import { staticHomepageContent } from './homepage'

type FooterLabels = Omit<SiteFooterContent, 'description' | 'services' | 'contactMethods' | 'socialAccounts'>

const footerLabels: Record<ContentLocale, FooterLabels> = {
  id: {
    navigationLabel: 'Navigasi footer',
    exploreHeading: 'Jelajahi',
    servicesHeading: 'Layanan',
    contactHeading: 'Kontak',
    socialHeading: 'Media Sosial',
    contactPageLabel: 'Hubungi Kami',
    pendingContact: ['Email — PENDING', 'WhatsApp — PENDING'],
    pendingSocial: ['Akun media sosial — PENDING'],
    privacyLabel: 'Kebijakan Privasi',
    termsLabel: 'Syarat & Ketentuan',
    copyright: '© {year} PAdi Creative Digital. Hak cipta dilindungi.',
    backToTopLabel: 'Kembali ke atas',
  },
  en: {
    navigationLabel: 'Footer navigation',
    exploreHeading: 'Explore',
    servicesHeading: 'Services',
    contactHeading: 'Contact',
    socialHeading: 'Social',
    contactPageLabel: 'Contact us',
    pendingContact: ['Email — PENDING', 'WhatsApp — PENDING'],
    pendingSocial: ['Social accounts — PENDING'],
    privacyLabel: 'Privacy Policy',
    termsLabel: 'Terms & Conditions',
    copyright: '© {year} PAdi Creative Digital. All rights reserved.',
    backToTopLabel: 'Back to top',
  },
}

export const staticSiteContent: SiteContentService = {
  async getFooter(locale) {
    const [hero, expertise] = await Promise.all([
      staticHomepageContent.getHeroSection(locale),
      staticHomepageContent.getExpertiseSection(locale),
    ])
    const labels = footerLabels[locale]
    const pending = isDemoContentAllowed()
    return {
      ...labels,
      description: hero.descriptor,
      services: expertise.pillars.map(({ key, title }) => ({ key, title })),
      contactMethods: [],
      socialAccounts: [],
      pendingContact: pending ? labels.pendingContact : [],
      pendingSocial: pending ? labels.pendingSocial : [],
    }
  },
  async getBranding() {
    // No approved logo in code: the text wordmark is shown until site settings supply one.
    return {}
  },
}
