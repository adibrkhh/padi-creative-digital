import type { Locale } from './locales'
import type { PackageType } from '@/content/contracts/pricing'

// P02 /pricing page. Section names follow PRD 09; the intro and section
// descriptions are drafted (2026-11-27) and await Adi's review.
export const pricingCopy = {
  id: {
    title: 'Harga',
    intro: 'Harga mulai dari untuk layanan yang terstandar, dan penawaran khusus untuk kebutuhan yang lebih kompleks.',
    sectionsLabel: 'Bagian harga',
    sections: {
      retainer: { title: 'Layanan Bulanan (Retainer)', intro: '' },
      project: { title: 'Proyek', intro: '' },
      'a-la-carte': { title: 'Layanan Satuan', intro: 'Pekerjaan satuan dengan cakupan yang jelas.' },
      custom: { title: 'Solusi Khusus', intro: 'Kebutuhan yang tidak cocok dengan paket mana pun? Ceritakan, dan kami siapkan penawaran yang sesuai.' },
    } satisfies Record<PackageType, { title: string; intro: string }>,
    details: 'Lihat rincian',
    included: 'Termasuk',
    excluded: 'Tidak termasuk',
    addOns: 'Tambahan opsional',
    terms: 'Durasi & ketentuan',
    choose: 'Pilih paket ini',
    request: 'Minta penawaran',
    quotationTitle: 'Minta penawaran',
    quotationIntro: 'Pilih paket bila sudah ada yang cocok, lalu ceritakan kebutuhan Anda. Kami akan menyiapkan penawaran yang sesuai.',
    metaDescription: 'Pilihan kerja sama PAdi Creative Digital: layanan bulanan, proyek, layanan satuan, dan solusi khusus.',
  },
  en: {
    title: 'Pricing',
    intro: 'Starting prices for standard services, and tailored quotes for more complex needs.',
    sectionsLabel: 'Pricing sections',
    sections: {
      retainer: { title: 'Monthly Retainers', intro: '' },
      project: { title: 'Project-Based Services', intro: '' },
      'a-la-carte': { title: 'À La Carte Services', intro: 'Single deliverables with a clear scope.' },
      custom: { title: 'Custom Solutions', intro: 'Needs that fit no package? Tell us and we will prepare a matching quote.' },
    } satisfies Record<PackageType, { title: string; intro: string }>,
    details: 'View details',
    included: 'Included',
    excluded: 'Not included',
    addOns: 'Optional add-ons',
    terms: 'Duration & terms',
    choose: 'Choose this package',
    request: 'Request a quote',
    quotationTitle: 'Request a quotation',
    quotationIntro: 'Pick a package if one fits, then tell us what you need. We will prepare a matching quote.',
    metaDescription: 'Ways to work with PAdi Creative Digital: monthly retainers, projects, à la carte services and custom solutions.',
  },
} as const satisfies Record<Locale, unknown>
