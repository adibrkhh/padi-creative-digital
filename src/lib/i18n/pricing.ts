import type { Locale } from './locales'
import type { PackageType } from '@/content/contracts/pricing'

// P02 /pricing page. Section names follow PRD 09; the intro and section
// descriptions are drafted (2026-11-27) and await Adi's review.
export const pricingCopy = {
  id: {
    title: 'Harga Layanan Kreatif & Digital',
    metaTitle: 'Harga Jasa Digital Marketing, Branding & Website',
    intro: 'Harga awal untuk layanan standar, dan penawaran khusus untuk kebutuhan yang lebih kompleks.',
    sectionsLabel: 'Bagian harga',
    sections: {
      retainer: { title: 'Layanan Bulanan (Retainer)', intro: '' },
      project: { title: 'Proyek Sesuai Kebutuhan', intro: '' },
      'a-la-carte': { title: 'Layanan Satuan', intro: 'Pekerjaan satuan dengan cakupan yang jelas.' },
      custom: { title: 'Solusi Khusus', intro: 'Belum menemukan paket yang pas? Pilih paket bila ada yang cocok, atau ceritakan kebutuhan Anda. Kami siapkan penawaran yang sesuai.' },
    } satisfies Record<PackageType, { title: string; intro: string }>,
    details: 'Lihat rincian',
    included: 'Termasuk',
    excluded: 'Tidak termasuk',
    addOns: 'Tambahan opsional',
    terms: 'Durasi & ketentuan',
    choose: 'Pilih paket ini',
    quotationTitle: 'Minta penawaran',
    metaDescription: 'Harga layanan bulanan, proyek, dan layanan satuan PAdi Creative Digital untuk digital marketing, branding, website, dan konten. Minta penawaran sesuai kebutuhan.',
  },
  en: {
    title: 'Pricing for Creative & Digital Services',
    metaTitle: 'Digital Marketing, Branding & Website Pricing',
    intro: 'Starting prices for standard services, and tailored quotes for more complex needs.',
    sectionsLabel: 'Pricing sections',
    sections: {
      retainer: { title: 'Monthly Retainers', intro: '' },
      project: { title: 'Custom Projects', intro: '' },
      'a-la-carte': { title: 'À La Carte Services', intro: 'Single deliverables with a clear scope.' },
      custom: { title: 'Custom Solutions', intro: 'No package that fits? Pick one if it does, or tell us what you need. We will prepare a matching quote.' },
    } satisfies Record<PackageType, { title: string; intro: string }>,
    details: 'View details',
    included: 'Included',
    excluded: 'Not included',
    addOns: 'Optional add-ons',
    terms: 'Duration & terms',
    choose: 'Choose this package',
    quotationTitle: 'Request a quote',
    metaDescription: 'Pricing for PAdi Creative Digital monthly retainers, projects and à la carte services in digital marketing, branding, websites and content. Request a tailored quote.',
  },
} as const satisfies Record<Locale, unknown>
