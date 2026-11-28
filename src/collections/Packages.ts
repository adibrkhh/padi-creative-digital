import type { Access, CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { Forbidden, ValidationError } from 'payload'
import { servicePillarKeys } from '../content/contracts/homepage'
import { can } from '../domain/access'
import { allow, subjectForRequest } from '../server/access/payload-access'
import { revalidateHomepage } from '../server/access/content-access'
import { previewLink, previewLocale } from '../lib/preview-path'
import { returnAfterCreate } from './return-after-create'

// PRD 09 Hybrid Pricing (C03a). Prices are business decisions: only accounts
// with "Ubah harga" (pricing.write) change or publish them (PRD 14: Poetrie
// reads pricing only). A "starting from" price needs an amount; "price on
// request" never shows a number (AGENTS rule 4: no invented prices).

export const packageTypes = ['retainer', 'project', 'a-la-carte', 'custom'] as const

const readPublishedOrPricing: Access = async ({ req }) =>
  can(await subjectForRequest(req), 'pricing.read') ? true : { _status: { equals: 'published' } }

const checkPrice: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const merged = { ...(originalDoc ?? {}), ...(data ?? {}) } as { _status?: string; priceType?: string; amount?: unknown }
  if ((data as { _status?: string } | undefined)?._status === 'published' && req.user && !can(await subjectForRequest(req), 'pricing.write')) throw new Forbidden(req.t)
  if (merged.priceType === 'starting_from' && !(typeof merged.amount === 'number' && merged.amount > 0)) {
    throw new ValidationError({ errors: [{ message: 'Isi harga "Mulai dari" dalam Rupiah, atau pilih "Berdasarkan penawaran".', path: 'amount' }] })
  }
  // A price on request never keeps an amount that could surface later.
  if (merged.priceType === 'quote_only' && data) (data as { amount?: unknown }).amount = null
  return data
}

const localizedList = (name: string, label: { id: string; en: string }, description: { id: string; en: string }) => ({
  name,
  label,
  type: 'array' as const,
  localized: true,
  maxRows: 15,
  labels: { singular: { id: 'Poin', en: 'Item' }, plural: { id: 'Poin', en: 'Items' } },
  admin: { description, components: { RowLabel: '@/components/content-panel/row-label#TitleRowLabel' } },
  fields: [{ name: 'title', label: { id: 'Isi', en: 'Text' }, type: 'text' as const, required: true, maxLength: 120 }],
})

export const Packages: CollectionConfig = {
  slug: 'packages',
  labels: { singular: { id: 'Paket harga', en: 'Package' }, plural: { id: 'Paket harga', en: 'Packages' } },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (_doc, { locale }) => previewLink(`/${previewLocale(locale)}/pricing`),
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'priceType', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: {
      id: 'Paket untuk halaman Harga dan bagian "Pilihan Kerja Sama" di beranda. Isi harga "Mulai dari" hanya jika sudah disetujui; selain itu pilih "Berdasarkan penawaran". Hanya akun dengan izin Ubah harga yang bisa mengubah dan menerbitkan.',
      en: 'Packages for the Pricing page and the homepage preview. Only accounts with pricing write access change or publish them.',
    },
  },
  versions: { drafts: true, maxPerDoc: 25 },
  orderable: true,
  access: {
    read: readPublishedOrPricing,
    readVersions: allow('pricing.read'),
    create: allow('pricing.write'),
    update: allow('pricing.write'),
    delete: allow('pricing.write'),
  },
  hooks: { beforeChange: [checkPrice], afterChange: [revalidateHomepage], afterDelete: [revalidateHomepage as never] },
  fields: [
    returnAfterCreate(true),
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'packages' } } } } },
    { name: 'title', label: { id: 'Nama paket', en: 'Package name' }, type: 'text', localized: true, required: true, maxLength: 80, admin: { description: { id: 'Mis. Pengelolaan Media Sosial.', en: 'E.g. Social Media Management.' } } },
    { name: 'summary', label: { id: 'Ringkasan singkat', en: 'Short summary' }, type: 'textarea', localized: true, required: true, maxLength: 240, admin: { description: { id: 'Selalu terlihat di kartu paket (1–2 kalimat).', en: 'Always visible on the card.' } } },
    {
      type: 'row',
      fields: [
        {
          name: 'priceType',
          label: { id: 'Cara harga', en: 'Price type' },
          type: 'select',
          required: true,
          defaultValue: 'quote_only',
          options: [
            { value: 'quote_only', label: { id: 'Berdasarkan penawaran', en: 'Price on request' } },
            { value: 'starting_from', label: { id: 'Mulai dari (harga disetujui)', en: 'Starting from (approved price)' } },
          ],
        },
        {
          name: 'amount',
          label: { id: 'Harga mulai dari (Rp)', en: 'Starting price (IDR)' },
          type: 'number',
          min: 0,
          max: 10_000_000_000,
          admin: { condition: (data) => data?.priceType === 'starting_from', description: { id: 'Angka saja tanpa titik, mis. 2500000 → tampil Rp 2.500.000.', en: 'Digits only, e.g. 2500000.' } },
        },
        {
          name: 'period',
          label: { id: 'Periode', en: 'Period' },
          type: 'select',
          defaultValue: 'none',
          options: [
            { value: 'none', label: { id: 'Sekali bayar / per proyek', en: 'One-off / per project' } },
            { value: 'month', label: { id: 'Per bulan', en: 'Per month' } },
          ],
          admin: { condition: (data) => data?.priceType === 'starting_from' },
        },
      ],
    },
    localizedList('inclusions', { id: 'Termasuk', en: 'Included' }, { id: 'Apa saja yang didapat klien. Tampil di bagian rincian.', en: 'What the client gets.' }),
    localizedList('exclusions', { id: 'Tidak termasuk', en: 'Not included' }, { id: 'Batas cakupan, mis. biaya iklan dibayar terpisah.', en: 'Scope limits.' }),
    localizedList('addOns', { id: 'Tambahan opsional', en: 'Optional add-ons' }, { id: 'Layanan tambahan yang bisa dipilih.', en: 'Optional extras.' }),
    { name: 'terms', label: { id: 'Durasi & ketentuan', en: 'Duration & terms' }, type: 'textarea', localized: true, maxLength: 600, admin: { description: { id: 'Mis. minimal kontrak 3 bulan, revisi 2 kali.', en: 'E.g. minimum 3 months, 2 revisions.' } } },
    {
      name: 'type',
      label: { id: 'Jenis paket', en: 'Package type' },
      type: 'select',
      required: true,
      defaultValue: 'retainer',
      options: [
        { value: 'retainer', label: { id: 'Layanan bulanan (retainer)', en: 'Monthly retainer' } },
        { value: 'project', label: { id: 'Proyek', en: 'Project-based' } },
        { value: 'a-la-carte', label: { id: 'À la carte (satuan)', en: 'À la carte' } },
        { value: 'custom', label: { id: 'Solusi khusus', en: 'Custom solution' } },
      ],
      admin: { position: 'sidebar', description: { id: 'Menentukan kelompok di halaman Harga. Retainer dan Proyek juga muncul di kartu beranda.', en: 'Groups packages on the Pricing page.' } },
    },
    {
      name: 'pillar',
      label: { id: 'Pilar layanan', en: 'Service pillar' },
      type: 'select',
      options: [
        { value: servicePillarKeys[0], label: { id: 'Pemasaran Digital & Pertumbuhan Bisnis', en: 'Digital Marketing & Growth' } },
        { value: servicePillarKeys[1], label: { id: 'Desain Kreatif & Branding', en: 'Creative & Branding' } },
        { value: servicePillarKeys[2], label: { id: 'Pembuatan Website', en: 'Website & Development' } },
        { value: servicePillarKeys[3], label: { id: 'Konten & Media Sosial', en: 'Content & Social Media' } },
      ],
      admin: { position: 'sidebar', description: { id: 'Untuk tautan "Lihat harga layanan" dari bagian Layanan.', en: 'Target of the Services pricing links.' } },
    },
  ],
}
