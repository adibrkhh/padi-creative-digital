import type { Field, GlobalConfig } from 'payload'
import { expertiseSection } from '../content/adapters/static/homepage'
import type { ServicePillarKey } from '../content/contracts/homepage'
import { contentGlobalBase, sectionHeading, startWith, translateAssist } from './shared'
import { previewLink, previewLocale } from '../lib/preview-path'

// PRD 05 Our Expertise (C02a). The four approved pillars are fixed fields:
// they cannot be added or removed (their keys link to the Pricing sections);
// each pillar's title, summary and services list are editable per language.
const pillarOf = (key: ServicePillarKey) => (locale: 'id' | 'en') => expertiseSection[locale].pillars.find((pillar) => pillar.key === key)!

export const pillarFields = {
  marketing: 'digital-marketing-growth',
  branding: 'creative-branding',
  website: 'website-development',
  content: 'content-social-media',
} as const satisfies Record<string, ServicePillarKey>

const pillar = (name: keyof typeof pillarFields, label: { id: string; en: string }): Field => {
  const copy = pillarOf(pillarFields[name])
  return {
    name,
    label,
    type: 'group',
    fields: [
      { name: 'title', label: { id: 'Nama pilar', en: 'Pillar name' }, type: 'text', localized: true, required: true, maxLength: 80, defaultValue: startWith((locale) => copy(locale).title) },
      {
        name: 'summary',
        label: { id: 'Ringkasan', en: 'Summary' },
        type: 'textarea',
        localized: true,
        maxLength: 200,
        defaultValue: startWith((locale) => copy(locale).summary),
        admin: { description: { id: 'Satu kalimat yang tampil saat pilar dibuka.', en: 'One sentence shown when the pillar opens.' } },
      },
      {
        name: 'items',
        label: { id: 'Daftar layanan', en: 'Services' },
        labels: { singular: { id: 'Layanan', en: 'Service' }, plural: { id: 'Layanan', en: 'Services' } },
        type: 'array',
        // Each language keeps its own list so approved English names stay as written.
        localized: true,
        minRows: 1,
        maxRows: 12,
        defaultValue: startWith((locale) => copy(locale).services.map((service) => ({ title: service.title }))),
        admin: { description: { id: 'Tambah, hapus, atau seret untuk mengubah urutan. Perubahan cakupan layanan sebaiknya disetujui Adi.', en: 'Add, remove or drag to reorder.' }, components: { RowLabel: '@/components/content-panel/row-label#TitleRowLabel' } },
        fields: [{ name: 'title', label: { id: 'Nama layanan', en: 'Service name' }, type: 'text', required: true, maxLength: 100 }],
      },
    ],
  }
}

export const Services: GlobalConfig = {
  ...contentGlobalBase,
  slug: 'services',
  label: { id: 'Layanan', en: 'Services' },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (_doc, { locale }) => previewLink(`/${previewLocale(locale)}#expertise`),
    ...contentGlobalBase.admin,
    description: {
      id: 'Bagian "Layanan Kami" di beranda: empat pilar layanan PAdi, masing-masing dengan ringkasan dan daftar layanan. Empat pilar ini tetap; isinya bisa diubah.',
      en: 'The homepage "Our Expertise" section: four fixed service pillars with summaries and services.',
    },
  },
  fields: [
    translateAssist('services'),
    ...sectionHeading((locale) => expertiseSection[locale]),
    {
      name: 'pricingLinkLabel',
      label: { id: 'Teks tautan ke harga', en: 'Pricing link text' },
      type: 'text',
      localized: true,
      maxLength: 40,
      defaultValue: startWith((locale) => expertiseSection[locale].pricingLinkLabel),
    },
    pillar('marketing', { id: 'Pilar 1 — Pemasaran Digital & Pertumbuhan Bisnis', en: 'Pillar 1 — Digital Marketing & Growth' }),
    pillar('branding', { id: 'Pilar 2 — Desain Kreatif & Branding', en: 'Pillar 2 — Creative & Branding' }),
    pillar('website', { id: 'Pilar 3 — Pembuatan Website', en: 'Pillar 3 — Website & Development' }),
    pillar('content', { id: 'Pilar 4 — Konten & Media Sosial', en: 'Pillar 4 — Content & Social Media' }),
  ],
}
