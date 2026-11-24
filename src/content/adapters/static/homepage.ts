// Static homepage adapter used until the Payload adapter exists (decision
// 2026-11-24: UI first, CMS later). It holds only PRD-approved copy and its
// reviewed translations — never invented business claims, prices or clients.
import type { ContentLocale } from '../../contracts/content-service'
import type { HomepageContentService, ProcessSectionContent } from '../../contracts/homepage'

// PRD 08 — How We Work. English is the PRD source; Indonesian is the
// 2026-11-24 translation recorded in PRD 08 for Adi's review.
const processSection: Record<ContentLocale, ProcessSectionContent> = {
  id: {
    kicker: 'Proses',
    heading: 'Cara Kami Bekerja',
    steps: [
      { key: 'discover', title: 'Eksplorasi', description: 'Memahami bisnis, pemangku kepentingan, tujuan, dan batasan.' },
      { key: 'audit-strategy', title: 'Audit & Strategi', description: 'Menelaah peluang dan merencanakan pendekatan.' },
      { key: 'create-execute', title: 'Kreasi & Eksekusi', description: 'Merancang, membangun, dan meluncurkan aktivitas yang telah disetujui.' },
      { key: 'review-refine', title: 'Tinjau & Sempurnakan', description: 'Mengevaluasi hasil dan melakukan iterasi.' },
      { key: 'deliver-grow', title: 'Serahkan & Kembangkan', description: 'Serah terima, pemeliharaan, dan menemukan peluang berikutnya.' },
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
  async getProcessSection(locale) {
    return processSection[locale]
  },
}
