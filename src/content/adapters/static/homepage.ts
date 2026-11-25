// Static homepage adapter used until the Payload adapter exists (decision
// 2026-11-24: UI first, CMS later). It holds only PRD-approved copy and its
// reviewed translations — never invented business claims, prices or clients.
import type { ContentLocale } from '../../contracts/content-service'
import type { ExpertiseSectionContent, HeroMedia, HeroSectionContent, HomepageContentService, ProcessSectionContent } from '../../contracts/homepage'
import { isDemoContentAllowed } from './demo'

// PRD 03 — Hero. Headline and Indonesian CTAs are PRD source; English CTAs were
// approved by Adi on 2026-11-24. The descriptor is a draft pending Adi's review.
const heroCopy: Record<ContentLocale, Omit<HeroSectionContent, 'media'>> = {
  id: {
    kicker: 'Creative Digital Studio',
    heading: 'Ide kreatif. Dampak nyata.',
    descriptor: 'Studio kreatif digital independen untuk strategi, desain, dan pertumbuhan digital.',
    primaryCta: { label: 'Jelajahi Karya', path: '/work' },
    secondaryCta: { label: 'Diskusikan Proyek', path: '/contact' },
    galleryLabel: 'Galeri sorotan',
    previousLabel: 'Media sebelumnya',
    nextLabel: 'Media berikutnya',
    slideLabel: 'Media {current} dari {total}',
  },
  en: {
    kicker: 'Creative Digital Studio',
    heading: 'Creative ideas. Real impact.',
    descriptor: 'An independent creative digital studio for strategy, design and digital growth.',
    primaryCta: { label: 'Explore Our Work', path: '/work' },
    secondaryCta: { label: 'Discuss a Project', path: '/contact' },
    galleryLabel: 'Featured gallery',
    previousLabel: 'Previous media',
    nextLabel: 'Next media',
    slideLabel: 'Media {current} of {total}',
  },
}

// Three DEMO placeholders (PRD 19 seed plan: 3 demo hero media). Local SVGs,
// visibly labeled DEMO; replaced by CMS media slots after F02/F04.
function demoHeroMedia(locale: ContentLocale): HeroMedia[] {
  const alt = locale === 'id' ? 'Placeholder DEMO — media hero' : 'DEMO placeholder — hero media'
  return [
    { key: 'demo-hero-01', type: 'image', src: '/demo/hero-01.svg', alt: `${alt} 01`, width: 1200, height: 1500, demo: true },
    { key: 'demo-hero-02', type: 'image', src: '/demo/hero-02.svg', alt: `${alt} 02`, width: 1600, height: 1200, demo: true },
    { key: 'demo-hero-03', type: 'image', src: '/demo/hero-03.svg', alt: `${alt} 03`, width: 1600, height: 1200, demo: true },
  ]
}

// PRD 05 — Our Expertise. English pillar and service names are the PRD source;
// Indonesian names and pillar summaries were approved by Adi on 2026-11-24
// and are recorded in PRD 05.
const expertiseSection: Record<ContentLocale, ExpertiseSectionContent> = {
  id: {
    kicker: 'Layanan',
    heading: 'Keahlian Kami',
    pricingLinkLabel: 'Lihat harga',
    pillars: [
      {
        key: 'digital-marketing-growth',
        title: 'Pemasaran Digital & Pertumbuhan',
        summary: 'Iklan berbayar, strategi, dan analitik untuk menjangkau audiens yang tepat dan mengukur hasilnya.',
        services: [
          { key: 'meta-ads-management', title: 'Pengelolaan Meta Ads' },
          { key: 'google-ads-management', title: 'Pengelolaan Google Ads' },
          { key: 'digital-marketing-strategy', title: 'Strategi Pemasaran Digital' },
          { key: 'campaign-audit-optimization', title: 'Audit & Optimasi Kampanye' },
          { key: 'performance-analytics-reporting', title: 'Analitik & Laporan Performa' },
        ],
      },
      {
        key: 'creative-branding',
        title: 'Kreatif & Branding',
        summary: 'Identitas visual dan materi kreatif yang membuat merek Anda mudah dikenali dan konsisten.',
        services: [
          { key: 'graphic-design', title: 'Desain Grafis' },
          { key: 'brand-identity-visual-direction', title: 'Identitas Merek & Arahan Visual' },
          { key: 'social-media-design', title: 'Desain Media Sosial' },
          { key: 'marketing-campaign-creative', title: 'Materi Kreatif Pemasaran & Kampanye' },
          { key: 'presentation-company-profile-design', title: 'Desain Presentasi & Company Profile' },
        ],
      },
      {
        key: 'website-development',
        title: 'Website & Pengembangan',
        summary: 'Website dan landing page yang dirancang dengan rapi, dari company profile hingga aplikasi web kustom.',
        services: [
          { key: 'company-profile-website', title: 'Website Company Profile' },
          { key: 'landing-page-development', title: 'Pembuatan Landing Page' },
          { key: 'wordpress-development', title: 'Pengembangan WordPress' },
          { key: 'website-redesign-optimization', title: 'Redesain & Optimasi Website' },
          { key: 'custom-website-web-application', title: 'Website Kustom & Aplikasi Web' },
        ],
      },
      {
        key: 'content-social-media',
        title: 'Konten & Media Sosial',
        summary: 'Perencanaan, produksi, dan pengelolaan konten agar media sosial Anda tetap aktif dan relevan.',
        services: [
          { key: 'social-media-management', title: 'Pengelolaan Media Sosial' },
          { key: 'content-strategy-planning', title: 'Strategi & Perencanaan Konten' },
          { key: 'content-calendar', title: 'Kalender Konten' },
          { key: 'short-form-video-editing', title: 'Editing Video Pendek' },
          { key: 'content-production-copywriting', title: 'Produksi Konten & Copywriting' },
        ],
      },
    ],
  },
  en: {
    kicker: 'Services',
    heading: 'Our Expertise',
    pricingLinkLabel: 'View pricing',
    pillars: [
      {
        key: 'digital-marketing-growth',
        title: 'Digital Marketing & Growth',
        summary: 'Paid advertising, strategy and analytics to reach the right audience and measure results.',
        services: [
          { key: 'meta-ads-management', title: 'Meta Ads Management' },
          { key: 'google-ads-management', title: 'Google Ads Management' },
          { key: 'digital-marketing-strategy', title: 'Digital Marketing Strategy' },
          { key: 'campaign-audit-optimization', title: 'Campaign Audit & Optimization' },
          { key: 'performance-analytics-reporting', title: 'Performance Analytics & Reporting' },
        ],
      },
      {
        key: 'creative-branding',
        title: 'Creative & Branding',
        summary: 'Visual identity and creative materials that make your brand recognisable and consistent.',
        services: [
          { key: 'graphic-design', title: 'Graphic Design' },
          { key: 'brand-identity-visual-direction', title: 'Brand Identity & Visual Direction' },
          { key: 'social-media-design', title: 'Social Media Design' },
          { key: 'marketing-campaign-creative', title: 'Marketing & Campaign Creative' },
          { key: 'presentation-company-profile-design', title: 'Presentation & Company Profile Design' },
        ],
      },
      {
        key: 'website-development',
        title: 'Website & Development',
        summary: 'Well-crafted websites and landing pages, from company profiles to custom web applications.',
        services: [
          { key: 'company-profile-website', title: 'Company Profile Website' },
          { key: 'landing-page-development', title: 'Landing Page Development' },
          { key: 'wordpress-development', title: 'WordPress Development' },
          { key: 'website-redesign-optimization', title: 'Website Redesign & Optimization' },
          { key: 'custom-website-web-application', title: 'Custom Website & Web Application' },
        ],
      },
      {
        key: 'content-social-media',
        title: 'Content & Social Media',
        summary: 'Planning, producing and managing content that keeps your social media active and relevant.',
        services: [
          { key: 'social-media-management', title: 'Social Media Management' },
          { key: 'content-strategy-planning', title: 'Content Strategy & Planning' },
          { key: 'content-calendar', title: 'Content Calendar' },
          { key: 'short-form-video-editing', title: 'Short-form Video Editing' },
          { key: 'content-production-copywriting', title: 'Content Production & Copywriting' },
        ],
      },
    ],
  },
}

// PRD 08 — How We Work. English is the PRD source; Indonesian is the
// translation approved by Adi on 2026-11-24 and recorded in PRD 08.
const processSection: Record<ContentLocale, ProcessSectionContent> = {
  id: {
    kicker: 'Proses',
    heading: 'Cara Kami Bekerja',
    steps: [
      { key: 'discover', title: 'Eksplorasi', description: 'Kami memahami bisnis Anda, pihak-pihak yang terlibat, tujuan, serta batasannya.' },
      { key: 'audit-strategy', title: 'Audit & Strategi', description: 'Kami menelaah peluang yang ada dan merencanakan pendekatannya.' },
      { key: 'create-execute', title: 'Kreasi & Eksekusi', description: 'Kami merancang, membangun, dan meluncurkan rencana yang telah Anda setujui.' },
      { key: 'review-refine', title: 'Evaluasi & Penyempurnaan', description: 'Kami mengevaluasi hasilnya dan terus melakukan perbaikan.' },
      { key: 'deliver-grow', title: 'Serah Terima & Pengembangan', description: 'Kami menyerahkan hasil kerja, merawatnya, dan menemukan peluang berikutnya.' },
    ],
  },
  en: {
    kicker: 'Process',
    heading: 'How We Work',
    steps: [
      { key: 'discover', title: 'Discover', description: 'Understand the business, stakeholders, goals and constraints.' },
      { key: 'audit-strategy', title: 'Audit & Strategy', description: 'Examine opportunities and plan the approach.' },
      { key: 'create-execute', title: 'Create & Execute', description: 'Design, build and launch approved activities.' },
      { key: 'review-refine', title: 'Review & Refine', description: 'Evaluate results and iterate.' },
      { key: 'deliver-grow', title: 'Deliver & Grow', description: 'Handoff, maintain and identify next opportunities.' },
    ],
  },
}

export const staticHomepageContent: HomepageContentService = {
  async getHeroSection(locale) {
    return { ...heroCopy[locale], media: isDemoContentAllowed() ? demoHeroMedia(locale) : [] }
  },
  async getExpertiseSection(locale) {
    return expertiseSection[locale]
  },
  async getProcessSection(locale) {
    return processSection[locale]
  },
}
