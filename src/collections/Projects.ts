import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, readPublishedOrDrafts, revalidateHomepage } from '../server/access/content-access'
import { servicePillarKeys } from '../content/contracts/homepage'
import { previewLink, previewLocale } from '../lib/preview-path'
import { returnAfterCreate } from './return-after-create'
import { pillarLabels } from '../domain/content/service-pillars'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Portfolio projects (PRD 04/12). The homepage shows up to six published
// projects marked "Unggulan", in manual order; /work lists every published
// project and /work/[slug] shows it as Visual Showcase or Case Study (P01).

const isCaseStudy = (data: Record<string, unknown> | undefined) => data?.template === 'case'
export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: { id: 'Karya', en: 'Project' }, plural: { id: 'Karya', en: 'Projects' } },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (doc, { locale }) => (typeof doc?.slug === 'string' && doc.slug ? previewLink(`/${previewLocale(locale)}/work/${doc.slug}`) : null),
    // P07 (Adi, 2026-12-10): the cards and page beside the form, redrawn as
    // the editor types (nothing is saved for it), on phone, tablet or desktop.
    livePreview: {
      openByDefault: true,
      url: ({ locale }) => `/studio/pratinjau-langsung/karya?locale=${previewLocale(typeof locale === 'object' && locale ? locale.code : locale)}`,
      breakpoints: [
        { name: 'mobile', label: 'Ponsel', width: 390, height: 844 },
        { name: 'tablet', label: 'Tablet', width: 820, height: 1180 },
        { name: 'desktop', label: 'Desktop', width: 1440, height: 900 },
      ],
    },
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'services', 'featured', 'order', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: { id: 'Isi judul, gambar utama, dan layanan, lalu Publikasikan: karya tampil di Portofolio dengan halamannya sendiri. Centang Unggulan agar tampil juga di beranda (maksimal 6). Versi English tampil setelah judul English diisi.', en: 'Featured projects appear in the homepage Selected Works (up to 6, sorted by Order).' },
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: readPublishedOrDrafts,
    readVersions: allow('content.read'),
    create: allow('content.write'),
    update: allow('content.write'),
    delete: allow('content.publish'),
  },
  hooks: { beforeChange: [guardPublish], afterChange: [revalidateHomepage], afterDelete: [revalidateHomepage as never] },
  defaultSort: 'order',
  fields: [
    returnAfterCreate(true),
    { name: 'livePreviewHint', type: 'ui', admin: { components: { Field: '@/components/content-panel/live-preview-hint#LivePreviewHint' } } },
    // T01: English drafts from the Indonesian copy (DeepL), reviewed before publishing.
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'projects' } } } } },
    { name: 'title', label: { id: 'Judul', en: 'Title' }, type: 'text', localized: true, required: true, maxLength: 120 },
    // S01 (Adi, 2026-11-30): one choice instead of two. Services (sidebar)
    // name the work; this label is only for a different text on the card.
    { name: 'category', label: { id: 'Label di kartu (opsional)', en: 'Card label (optional)' }, type: 'text', localized: true, maxLength: 60, admin: { description: { id: 'Kosongkan untuk memakai nama Layanan pertama (di kanan). Isi hanya bila ingin teks lain, mis. "Identitas Brand".', en: 'Empty: the first service name is shown.' } } },
    { name: 'summary', label: { id: 'Ringkasan', en: 'Summary' }, type: 'textarea', localized: true, maxLength: 300 },
    // P01: Case Study sections (only with the Case Study template). Results
    // only when verifiable and approved (PRD 04; AGENTS rule 4).
    {
      name: 'caseStudy',
      label: { id: 'Studi kasus', en: 'Case study' },
      type: 'group',
      admin: { condition: (data) => isCaseStudy(data), description: { id: 'Tampil di halaman karya bila Tampilan halaman = Case Study. Kosongkan bagian yang tidak relevan.', en: 'Shown with the Case Study template.' } },
      fields: [
        { name: 'challenge', label: { id: 'Tantangan', en: 'Challenge' }, type: 'textarea', localized: true, maxLength: 1200 },
        { name: 'approach', label: { id: 'Pendekatan', en: 'Approach' }, type: 'textarea', localized: true, maxLength: 1200 },
        { name: 'solution', label: { id: 'Yang kami kerjakan', en: 'What we did' }, type: 'textarea', localized: true, maxLength: 1500 },
        { name: 'outcome', label: { id: 'Hasil', en: 'Outcome' }, type: 'textarea', localized: true, maxLength: 800, admin: { description: { id: 'Hanya hasil yang benar dan disetujui klien. Jangan menulis angka yang tidak bisa dibuktikan.', en: 'Only verifiable, approved results.' } } },
      ],
    },
    {
      name: 'poster',
      label: { id: 'Gambar utama', en: 'Poster image' },
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: { id: 'Satu gambar untuk semuanya: kartu di Portofolio, Karya Pilihan dan hero beranda (bila Unggulan), dan pembuka halaman karya.', en: 'Used on cards, the homepage and as the opening image of the project page.' } },
    },
    {
      name: 'video',
      label: { id: 'Video pratinjau (opsional)', en: 'Preview video (optional)' },
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
    },
    {
      name: 'gallery',
      label: { id: 'Galeri karya', en: 'Gallery' },
      type: 'array',
      maxRows: 24,
      labels: { singular: { id: 'Gambar', en: 'Image' }, plural: { id: 'Gambar', en: 'Images' } },
      admin: { description: { id: 'Gambar atau video tambahan, tampil di bawah Gambar utama (Gambar utama tidak perlu diunggah lagi di sini). Seret untuk mengubah urutan.', en: 'More images or videos for the project page.' } },
      fields: [
        { name: 'media', label: { id: 'Gambar / video', en: 'Image / video' }, type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', label: { id: 'Keterangan (opsional)', en: 'Caption (optional)' }, type: 'text', localized: true, maxLength: 160 },
      ],
    },
    {
      name: 'seo',
      label: { id: 'SEO (opsional)', en: 'SEO (optional)' },
      type: 'group',
      admin: { description: { id: 'Kosongkan untuk memakai judul dan ringkasan.', en: 'Leave empty to use the title and summary.' } },
      fields: [
        { name: 'title', label: { id: 'Judul di Google', en: 'Search title' }, type: 'text', localized: true, maxLength: 70 },
        { name: 'description', label: { id: 'Deskripsi di Google', en: 'Search description' }, type: 'textarea', localized: true, maxLength: 160 },
      ],
    },
    {
      name: 'slug',
      label: { id: 'Alamat halaman (slug)', en: 'Slug' },
      type: 'text',
      required: true,
      unique: true,
      index: true,
      maxLength: 80,
      admin: { position: 'sidebar', components: { Field: { path: '@/components/content-panel/slug-field#SlugField', clientProps: { from: 'title', max: 90 } } }, description: { id: 'Terisi otomatis dari judul; tidak perlu diubah.', en: 'Filled from the title; lowercase and hyphens.' } },
      validate: (value: unknown) => (typeof value === 'string' && slugPattern.test(value)) || 'Gunakan huruf kecil, angka, dan tanda hubung.',
    },
    { name: 'year', label: { id: 'Tahun', en: 'Year' }, type: 'text', maxLength: 4, admin: { position: 'sidebar' }, validate: (value: unknown) => !value || /^\d{4}$/.test(String(value)) || 'Isi 4 digit tahun, mis. 2026.' },
    {
      name: 'template',
      label: { id: 'Tampilan halaman', en: 'Page template' },
      type: 'select',
      defaultValue: 'visual',
      options: [
        { value: 'visual', label: { id: 'Visual Showcase', en: 'Visual Showcase' } },
        { value: 'case', label: { id: 'Case Study', en: 'Case Study' } },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'services',
      label: { id: 'Layanan', en: 'Services' },
      type: 'select',
      hasMany: true,
      options: servicePillarKeys.map((key) => ({ value: key, label: pillarLabels[key] })),
      admin: { position: 'sidebar', description: { id: 'Pilih minimal satu. Menjadi label kartu dan filter di Portofolio.', en: 'Service pillars; used as filters on /work.' } },
    },
    {
      name: 'client',
      label: { id: 'Klien (opsional)', en: 'Client (optional)' },
      type: 'relationship',
      relationTo: 'clients',
      admin: { position: 'sidebar', description: { id: 'Nama klien tampil hanya bila izin logonya Disetujui dan sudah terbit.', en: 'Shown only when the client entry is approved and published.' } },
    },
    { name: 'featured', label: { id: 'Unggulan di beranda', en: 'Featured on homepage' }, type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'order', label: { id: 'Urutan', en: 'Order' }, type: 'number', defaultValue: 100, min: 0, max: 9999, admin: { position: 'sidebar', description: { id: 'Angka kecil tampil lebih dulu.', en: 'Lower numbers come first.' } } },
  ],
}
