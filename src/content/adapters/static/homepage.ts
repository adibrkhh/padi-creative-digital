// Static homepage adapter used until the Payload adapter exists (decision
// 2026-11-24: UI first, CMS later). It holds only PRD-approved copy and its
// reviewed translations — never invented business claims, prices or clients.
import type { ContentLocale } from '../../contracts/content-service'
import type { ContactCtaContent, ExpertiseSectionContent, HeroMedia, HeroSectionContent, HomepageContentService, ArticleTeaser, ClientCategory, ClientEntry, ClientsSectionContent, InsightsPreviewContent, PricingPreviewContent, ProcessSectionContent, ProjectCard, SelectedWorksContent, StudioSectionContent } from '../../contracts/homepage'
import { isDemoContentAllowed } from './demo'

// PRD 03 — Hero. Headline and Indonesian CTAs are PRD source; English CTAs were
// approved by Adi on 2026-11-24. The descriptor is a draft pending Adi's review.
const heroCopy: Record<ContentLocale, Omit<HeroSectionContent, 'media'>> = {
  id: {
    kicker: 'Studio Kreatif Digital',
    heading: 'Ide kreatif. Dampak nyata.',
    descriptor: 'Kami adalah studio kreatif yang memadukan strategi, desain, dan teknologi untuk membantu bisnis Anda berkembang di dunia digital.',
    primaryCta: { label: 'Jelajahi Karya', path: '/work' },
    secondaryCta: { label: 'Diskusikan Proyek', path: '/contact' },
    galleryLabel: 'Galeri pilihan',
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
  const alt = locale === 'id' ? 'Gambar contoh DEMO — media utama' : 'DEMO placeholder — hero media'
  return [
    { key: 'demo-hero-01', type: 'image', src: '/demo/hero-01.svg', alt: `${alt} 01`, width: 1200, height: 1500, demo: true },
    { key: 'demo-hero-02', type: 'image', src: '/demo/hero-02.svg', alt: `${alt} 02`, width: 1600, height: 1200, demo: true },
    { key: 'demo-hero-03', type: 'image', src: '/demo/hero-03.svg', alt: `${alt} 03`, width: 1600, height: 1200, demo: true },
  ]
}

// PRD 05 — Our Expertise. English pillar and service names are the PRD source;
// Indonesian names and pillar summaries were approved by Adi on 2026-11-24
// and are recorded in PRD 05.
export const expertiseSection: Record<ContentLocale, ExpertiseSectionContent> = {
  id: {
    kicker: 'Keahlian',
    heading: 'Layanan Kami',
    pricingLinkLabel: 'Lihat harga layanan',
    pillars: [
      {
        key: 'digital-marketing-growth',
        title: 'Pemasaran Digital & Pertumbuhan Bisnis',
        summary: 'Strategi, iklan berbayar, dan analisis data untuk menjangkau audiens yang tepat serta mengukur hasilnya.',
        services: [
          { key: 'meta-ads-management', title: 'Pengelolaan Iklan Meta (Facebook & Instagram)' },
          { key: 'google-ads-management', title: 'Pengelolaan Iklan Google' },
          { key: 'digital-marketing-strategy', title: 'Strategi Pemasaran Digital' },
          { key: 'campaign-audit-optimization', title: 'Audit & Optimasi Kampanye Iklan' },
          { key: 'performance-analytics-reporting', title: 'Analisis Data & Laporan Kinerja' },
        ],
      },
      {
        key: 'creative-branding',
        title: 'Desain Kreatif & Branding',
        summary: 'Identitas visual dan materi kreatif yang membuat brand Anda konsisten dan mudah dikenali.',
        services: [
          { key: 'graphic-design', title: 'Desain Grafis' },
          { key: 'brand-identity-visual-direction', title: 'Identitas Brand & Konsep Visual' },
          { key: 'social-media-design', title: 'Desain Konten Media Sosial' },
          { key: 'marketing-campaign-creative', title: 'Materi Promosi & Kampanye' },
          { key: 'presentation-company-profile-design', title: 'Desain Presentasi & Company Profile' },
        ],
      },
      {
        key: 'website-development',
        title: 'Pembuatan Website',
        summary: 'Pembuatan website dan landing page yang rapi dan profesional, mulai dari company profile hingga aplikasi web sesuai kebutuhan.',
        services: [
          { key: 'company-profile-website', title: 'Website Company Profile' },
          { key: 'landing-page-development', title: 'Pembuatan Landing Page' },
          { key: 'wordpress-development', title: 'Pembuatan Website WordPress' },
          { key: 'website-redesign-optimization', title: 'Desain Ulang & Optimasi Website' },
          { key: 'custom-website-web-application', title: 'Website & Aplikasi Web Sesuai Kebutuhan' },
        ],
      },
      {
        key: 'content-social-media',
        title: 'Konten & Media Sosial',
        summary: 'Perencanaan, produksi, dan pengelolaan konten agar media sosial Anda tetap aktif dan relevan.',
        services: [
          { key: 'social-media-management', title: 'Pengelolaan Media Sosial' },
          { key: 'content-strategy-planning', title: 'Strategi & Perencanaan Konten' },
          { key: 'content-calendar', title: 'Penyusunan Kalender Konten' },
          { key: 'short-form-video-editing', title: 'Editing Video Pendek untuk Media Sosial' },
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
export const processSection: Record<ContentLocale, ProcessSectionContent> = {
  id: {
    kicker: 'Alur Kerja',
    heading: 'Cara Kami Bekerja',
    steps: [
      { key: 'discover', title: 'Pengenalan Bisnis', description: 'Kami mempelajari bisnis Anda, pihak yang terlibat, tujuan, serta kendala yang ada.' },
      { key: 'audit-strategy', title: 'Audit & Strategi', description: 'Kami menganalisis peluang yang ada, lalu menyusun strategi dan rencana kerja yang tepat.' },
      { key: 'create-execute', title: 'Pengerjaan Proyek', description: 'Kami merancang, membangun, dan menjalankan rencana yang telah Anda setujui.' },
      { key: 'review-refine', title: 'Evaluasi & Penyempurnaan', description: 'Kami mengevaluasi hasilnya dan terus melakukan perbaikan.' },
      { key: 'deliver-grow', title: 'Serah Terima & Pengembangan', description: 'Kami menyerahkan hasil kerja, memastikan semuanya berjalan baik, dan mencari peluang pengembangan berikutnya.' },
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

// PRD 04 — Selected Works. Section copy added 2026-11-24 (pending Adi's review).
const selectedWorksCopy: Record<ContentLocale, Omit<SelectedWorksContent, 'projects'>> = {
  id: { kicker: 'Portofolio', heading: 'Proyek Pilihan', viewAllLabel: 'Lihat semua proyek', viewAllPath: '/work', viewProjectLabel: 'Lihat detail proyek', soundLabel: 'Suara video {title}' },
  en: { kicker: 'Work', heading: 'Selected Works', viewAllLabel: 'View all work', viewAllPath: '/work', viewProjectLabel: 'View project', soundLabel: 'Video sound: {title}' },
}

// Six clearly fictional DEMO projects (PRD 19 seed plan) in a manual featured
// order. Categories use the approved PRD 05 pillars; no clients, years or
// results are invented. Two carry DEMO preview videos for the smart preview.
export const demoProjectPillars = ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media', 'creative-branding', 'website-development'] as const

export function demoProjects(locale: ContentLocale): ProjectCard[] {
  const pillarTitles = Object.fromEntries(expertiseSection[locale].pillars.map((pillar) => [pillar.key, pillar.title]))
  return demoProjectPillars.map((pillar, index) => {
    const number = String(index + 1).padStart(2, '0')
    const title = locale === 'id' ? `DEMO · Proyek Contoh ${number}` : `DEMO · Sample Project ${number}`
    return {
      key: `demo-work-${number}`,
      slug: `demo-project-${number}`,
      title,
      category: pillarTitles[pillar],
      poster: { src: `/demo/work-${number}.svg`, alt: `${title} — ${locale === 'id' ? 'gambar contoh' : 'placeholder image'}`, width: 1600, height: 1200 },
      video: number === '01' || number === '04' ? { src: `/demo/work-${number}.webm`, type: 'video/webm' } : undefined,
      demo: true,
    }
  })
}

// PRD 06 — The Studio. Names, roles and role descriptions follow PRD 06; the
// introduction paragraphs are drafts (2026-11-24) pending Adi's review. Poetrie
// is presented as Creative Partner only — never as a trained designer.
export const studioCopy: Record<ContentLocale, Omit<StudioSectionContent, 'photoPendingLabel'>> = {
  id: {
    kicker: 'Kepemimpinan',
    heading: 'Sosok di balik visi kami.',
    paragraphs: [
      'PAdi Creative Digital adalah studio kreatif yang dijalankan langsung oleh para pendirinya. Nama PAdi berasal dari Poetrie dan Adi, dua orang di balik studio ini, namun maknanya lebih dari sekadar gabungan inisial.',
      'Kami memadukan strategi, desain, dan teknologi dalam satu tim.',
    ],
    people: [
      { key: 'adi', name: 'Adi', role: 'Founder & Digital Strategist', description: 'Bertanggung jawab atas strategi pemasaran, arahan kreatif, dan jalannya setiap proyek.' },
      { key: 'poetrie', name: 'Poetrie', role: 'Creative Partner', description: 'Memberikan sudut pandang kreatif dan menjadi rekan kolaborasi.' },
    ],
    labels: {
      carousel: 'Profil pendiri',
      slide: '{index} dari {total}: {name}',
      previous: 'Profil sebelumnya',
      next: 'Profil berikutnya',
      show: 'Tampilkan profil {name}',
      readBio: 'Baca bio',
      closeBio: 'Tutup',
      linkedin: 'LinkedIn {name}',
      email: 'Email {name}',
      social: '{platform} {name}',
    },
  },
  en: {
    kicker: 'The Leadership',
    heading: 'The minds behind the vision.',
    paragraphs: [
      'PAdi Creative Digital is an independent creative digital studio. The name comes from Poetrie and Adi, the two people behind it, yet its meaning reaches beyond the initials.',
      'We work studio-first and founder-backed: one team bringing strategy, design and technology together.',
    ],
    people: [
      { key: 'adi', name: 'Adi', role: 'Founder & Digital Strategist', description: 'Strategic marketing, creative direction and delivery leadership.' },
      { key: 'poetrie', name: 'Poetrie', role: 'Creative Partner', description: 'Contributes creative perspective and collaboration.' },
    ],
    labels: {
      carousel: 'Founder profiles',
      slide: '{index} of {total}: {name}',
      previous: 'Previous profile',
      next: 'Next profile',
      show: 'Show {name}\'s profile',
      readBio: 'Read bio',
      closeBio: 'Close',
      linkedin: '{name} on LinkedIn',
      email: 'Email {name}',
      social: '{name} on {platform}',
    },
  },
}

// PRD 07 — Clients & Experience. Copy drafted 2026-11-24 (pending review).
const clientsCopy: Record<ContentLocale, Omit<ClientsSectionContent, 'clients' | 'testimonials'>> = {
  id: {
    kicker: 'Klien',
    heading: 'Klien & Pengalaman',
    intro: 'Kami mencantumkan setiap nama sesuai perannya: klien yang bekerja langsung dengan studio, pengalaman profesional founder sebelumnya, dan proyek kolaborasi kreatif.',
    filterLabel: 'Saring berdasarkan kategori',
    allLabel: 'Semua',
    categoryLabels: { 'studio-client': 'Klien Studio', 'founder-experience': 'Pengalaman Founder', 'creative-collaboration': 'Kolaborasi Kreatif' },
    resultLabel: 'Menampilkan {count} nama',
    emptyLabel: 'Belum ada nama untuk kategori ini.',
  },
  en: {
    kicker: 'Clients',
    heading: 'Clients & Experience',
    intro: 'Every name is listed by its role: clients who work directly with the studio, the founder’s earlier professional experience, and creative collaborations.',
    filterLabel: 'Filter by category',
    allLabel: 'All',
    categoryLabels: { 'studio-client': 'Studio Clients', 'founder-experience': 'Founder Experience', 'creative-collaboration': 'Creative Collaborations' },
    resultLabel: 'Showing {count} names',
    emptyLabel: 'No names in this category yet.',
  },
}

// Eight DEMO logos (PRD 19 seed plan: demo logos), clearly labeled; no real
// brands. Distribution exercises every filter.
const demoClientCategories: ClientCategory[] = ['studio-client', 'studio-client', 'founder-experience', 'studio-client', 'creative-collaboration', 'founder-experience', 'creative-collaboration', 'founder-experience']

function demoClients(): ClientEntry[] {
  return demoClientCategories.map((category, index) => {
    const number = String(index + 1).padStart(2, '0')
    return { key: `demo-logo-${number}`, name: `DEMO Logo ${number}`, category, logo: { src: `/demo/logo-${number}.svg`, width: 320, height: 160 }, demo: true }
  })
}

// PRD 09 — Pricing preview: Monthly Retainer + Custom Projects. No prices are
// approved, so both are quote-only; never show a fictional amount. Copy drafted
// 2026-11-24 (client-focused Indonesian), pending Adi's review.
const pricingPreview: Record<ContentLocale, PricingPreviewContent> = {
  id: {
    kicker: 'Harga',
    heading: 'Pilihan Kerja Sama',
    quoteOnlyLabel: 'Harga berdasarkan penawaran',
    startingFromLabel: 'Mulai dari {price}',
    perMonthLabel: '/bulan',
    viewAllLabel: 'Lihat semua harga',
    cards: [
      {
        key: 'monthly-retainer',
        title: 'Layanan Bulanan (Retainer)',
        summary: 'Dukungan rutin setiap bulan untuk satu layanan atau gabungan beberapa layanan, dengan cakupan kerja yang jelas.',
        items: ['Pengelolaan Media Sosial', 'Desain Kreatif', 'Pemasaran Digital & Iklan', 'Paket Kombinasi Layanan (pilih sesuai kebutuhan)'],
        price: { type: 'quote_only' },
        ctaLabel: 'Minta penawaran',
      },
      {
        key: 'custom-projects',
        title: 'Proyek Sesuai Kebutuhan',
        summary: 'Proyek satu kali seperti website, identitas brand, atau kampanye, dengan cakupan dan harga yang disesuaikan dengan kebutuhan Anda.',
        items: ['Website & landing page', 'Identitas brand', 'Kampanye & materi promosi', 'Aplikasi web sesuai kebutuhan'],
        price: { type: 'quote_only' },
        ctaLabel: 'Diskusikan proyek Anda',
      },
    ],
  },
  en: {
    kicker: 'Pricing',
    heading: 'Ways to Work Together',
    quoteOnlyLabel: 'Price on request',
    startingFromLabel: 'Starting from {price}',
    perMonthLabel: '/month',
    viewAllLabel: 'View full pricing',
    cards: [
      {
        key: 'monthly-retainer',
        title: 'Monthly Retainer',
        summary: 'Ongoing monthly support for one service or a combination, with a clearly defined scope.',
        items: ['Social Media Management', 'Creative Design', 'Digital Marketing & Ads', 'Integrated Digital Support (custom combination)'],
        price: { type: 'quote_only' },
        ctaLabel: 'Request a quotation',
      },
      {
        key: 'custom-projects',
        title: 'Custom Projects',
        summary: 'One-off projects such as websites, brand identities or campaigns, scoped and quoted to your needs.',
        items: ['Websites & landing pages', 'Brand identity', 'Campaigns & promotional materials', 'Custom web applications'],
        price: { type: 'quote_only' },
        ctaLabel: 'Discuss your project',
      },
    ],
  },
}

// PRD 10 — Insights preview (one main + two supporting). Copy drafted
// 2026-11-24 (client-focused Indonesian), pending Adi's review.
const insightsCopy: Record<ContentLocale, Omit<InsightsPreviewContent, 'articles'>> = {
  id: { kicker: 'Artikel', heading: 'Artikel Terbaru', viewAllLabel: 'Lihat semua artikel', readLabel: 'Baca artikel' },
  en: { kicker: 'Insights', heading: 'Latest Insights', viewAllLabel: 'View all insights', readLabel: 'Read article' },
}

// Four DEMO articles (PRD 19 seed plan; main + three supporting). Clearly
// fictional: no invented authors, dates, advice or results; one category per
// PRD 05 pillar.
export const demoArticlePillars = ['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media'] as const

export function demoArticles(locale: ContentLocale): ArticleTeaser[] {
  const pillarTitles = Object.fromEntries(expertiseSection[locale].pillars.map((pillar) => [pillar.key, pillar.title]))
  return demoArticlePillars.map((pillar, index) => {
    const number = String(index + 1).padStart(2, '0')
    const title = locale === 'id' ? `DEMO · Judul Artikel Contoh ${number}` : `DEMO · Sample Article Title ${number}`
    return {
      key: `demo-article-${number}`,
      slug: `demo-article-${number}`,
      title,
      excerpt: locale === 'id'
        ? 'Ringkasan contoh untuk menguji tata letak. Artikel asli akan ditulis dan ditinjau sebelum diterbitkan.'
        : 'Sample summary to test the layout. Real articles will be written and reviewed before publishing.',
      category: pillarTitles[pillar],
      cover: { src: `/demo/article-${number}.svg`, alt: `${title} — ${locale === 'id' ? 'gambar sampul contoh' : 'placeholder cover'}`, width: 1600, height: 1000 },
      demo: true,
    }
  })
}

// PRD 11 — Contact CTA. Heading is PRD source; the rest drafted 2026-11-25
// (client-focused Indonesian), pending Adi's review. No WhatsApp number,
// email or response time is approved yet, so none is supplied.
const contactCtaCopy: Record<ContentLocale, Omit<ContactCtaContent, 'pendingNote'> & { pendingNote: string }> = {
  id: {
    kicker: 'Hubungi Kami',
    heading: 'Punya ide? Mari wujudkan bersama.',
    body: 'Ceritakan kebutuhan bisnis Anda. Kami akan membalas dan membantu menentukan langkah yang paling tepat.',
    primaryCta: { label: 'Diskusikan Proyek', path: '/contact' },
    pendingNote: 'Tombol WhatsApp akan tampil setelah nomor resmi disetujui — PENDING',
  },
  en: {
    kicker: 'Contact',
    heading: "Have an idea? Let's make it real.",
    body: "Tell us what your business needs. We'll get back to you and help you choose the right next step.",
    primaryCta: { label: 'Discuss a Project', path: '/contact' },
    pendingNote: 'The WhatsApp button appears once the official number is approved — PENDING',
  },
}

export const staticHomepageContent: HomepageContentService = {
  async getContactCta(locale) {
    const { pendingNote, ...copy } = contactCtaCopy[locale]
    return isDemoContentAllowed() ? { ...copy, pendingNote } : copy
  },
  async getInsightsPreview(locale) {
    return { ...insightsCopy[locale], articles: isDemoContentAllowed() ? demoArticles(locale) : [] }
  },
  async getPricingPreview(locale) {
    return pricingPreview[locale]
  },
  async getClientsSection(locale) {
    // No testimonials are approved yet, so none are supplied (PRD 07).
    return { ...clientsCopy[locale], clients: isDemoContentAllowed() ? demoClients() : [], testimonials: [] }
  },
  async getStudioSection(locale) {
    // Authentic portraits are not supplied yet (PRD 06): cards show initials,
    // marked PENDING in development/staging only.
    const photoPendingLabel = isDemoContentAllowed() ? (locale === 'id' ? 'Foto asli — PENDING' : 'Authentic photo — PENDING') : undefined
    return { ...studioCopy[locale], photoPendingLabel }
  },
  async getSelectedWorks(locale) {
    return { ...selectedWorksCopy[locale], projects: isDemoContentAllowed() ? demoProjects(locale) : [] }
  },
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
