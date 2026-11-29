import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, readPublishedOrDrafts, revalidateHomepage } from '../server/access/content-access'
import { servicePillarKeys } from '../content/contracts/homepage'
import { previewLink, previewLocale } from '../lib/preview-path'
import { returnAfterCreate } from './return-after-create'
import { socialLabels, socialPlatforms } from '../domain/content/social-platforms'
import { parseTimestamp, parseVideoUrl } from '../domain/content/video-link'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Portfolio projects (PRD 04/12). The homepage shows up to six published
// projects marked "Unggulan", in manual order; /work lists every published
// project and /work/[slug] shows it as Visual Showcase or Case Study (P01).

const pillarLabels: Record<(typeof servicePillarKeys)[number], { id: string; en: string }> = {
  'digital-marketing-growth': { id: 'Pemasaran Digital & Pertumbuhan Bisnis', en: 'Digital Marketing & Business Growth' },
  'creative-branding': { id: 'Desain Kreatif & Branding', en: 'Creative Design & Branding' },
  'website-development': { id: 'Pembuatan Website', en: 'Website Development' },
  'content-social-media': { id: 'Konten & Media Sosial', en: 'Content & Social Media' },
}
const isCaseStudy = (data: Record<string, unknown> | undefined) => data?.template === 'case'
// The chosen video source; projects saved before the choice existed keep
// their uploaded video.
export function videoChoice(data: Record<string, unknown> | undefined): 'none' | 'upload' | 'link' {
  const value = data?.videoSource
  if (value === 'upload' || value === 'link' || value === 'none') return value
  return data?.video ? 'upload' : 'none'
}
export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: { id: 'Karya', en: 'Project' }, plural: { id: 'Karya', en: 'Projects' } },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (doc, { locale }) => (typeof doc?.slug === 'string' && doc.slug ? previewLink(`/${previewLocale(locale)}/work/${doc.slug}`) : null),
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'featured', 'order', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: { id: 'Portofolio PAdi. Semua karya yang dipublikasikan tampil di halaman Portofolio (/work) dan punya halaman sendiri (Visual Showcase atau Case Study). Yang dicentang Unggulan juga tampil di Karya Pilihan beranda, maksimal 6, urut berdasarkan Urutan. Di versi English, karya tampil setelah judulnya diisi dalam bahasa Inggris (pakai tombol terjemahan DeepL).', en: 'Featured projects appear in the homepage Selected Works (up to 6, sorted by Order).' },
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
    // T01: English drafts from the Indonesian copy (DeepL), reviewed before publishing.
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'projects' } } } } },
    { name: 'title', label: { id: 'Judul', en: 'Title' }, type: 'text', localized: true, required: true, maxLength: 120 },
    { name: 'category', label: { id: 'Kategori', en: 'Category' }, type: 'text', localized: true, required: true, maxLength: 60 },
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
    },
    // Video of the project (Adi, 2026-11-29): one choice, so only the fields
    // of that choice are shown. Projects saved before have no choice yet:
    // their uploaded video keeps working ("upload").
    {
      name: 'videoSource',
      label: { id: 'Video karya', en: 'Project video' },
      type: 'radio',
      defaultValue: 'none',
      options: [
        { value: 'none', label: { id: 'Tanpa video', en: 'No video' } },
        { value: 'upload', label: { id: 'Upload video', en: 'Upload a video' } },
        { value: 'link', label: { id: 'Link YouTube / Vimeo', en: 'YouTube / Vimeo link' } },
      ],
      admin: { layout: 'horizontal', description: { id: 'Upload: file pendek (maks. 4 MB) yang diputar di website. Link: video dari YouTube/Vimeo, dimuat saat pengunjung menekan putar.', en: 'Upload a short file, or link a YouTube/Vimeo video.' } },
    },
    {
      name: 'video',
      label: { id: 'File video', en: 'Video file' },
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
      admin: { condition: (data) => videoChoice(data) === 'upload' },
    },
    // Preview (Adi, 2026-11-29): a YouTube/Vimeo video on the project page,
    // loaded only after a click.
    {
      name: 'externalVideo',
      label: false,
      type: 'group',
      admin: { condition: (data) => videoChoice(data) === 'link', hideGutter: true },
      fields: [
        {
          name: 'url',
          label: { id: 'Alamat video YouTube / Vimeo', en: 'YouTube / Vimeo URL' },
          type: 'text',
          maxLength: 200,
          admin: { placeholder: 'https://youtu.be/… atau https://vimeo.com/…' },
          validate: (value: unknown, { data }: { data?: Record<string, unknown> }) => {
            if (videoChoice(data) !== 'link') return true
            if (!value) return 'Tempel alamat video YouTube atau Vimeo'
            return Boolean(parseVideoUrl(value)) || 'Gunakan alamat video YouTube atau Vimeo yang diawali https://'
          },
        },
        {
          type: 'collapsible',
          label: { id: 'Putar sebagian saja (opsional)', en: 'Play only a part (optional)' },
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'start', label: { id: 'Dari', en: 'From' }, type: 'text', maxLength: 8, admin: { placeholder: '0:30', width: '50%' }, validate: (value: unknown) => parseTimestamp(value) !== null || 'Tulis waktu seperti 0:30 atau 1:02:03' },
                { name: 'end', label: { id: 'Sampai', en: 'To' }, type: 'text', maxLength: 8, admin: { placeholder: '0:45', width: '50%', description: { id: 'Hanya YouTube.', en: 'YouTube only.' } }, validate: (value: unknown, { siblingData }: { siblingData?: { start?: unknown } }) => {
                  const end = parseTimestamp(value)
                  if (end === null) return 'Tulis waktu seperti 0:45 atau 1:02:03'
                  const start = parseTimestamp(siblingData?.start) ?? 0
                  return end === undefined || (start !== null && end > start) || 'Waktu selesai harus setelah waktu mulai'
                } },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: { id: 'Tautan media sosial (opsional)', en: 'Social media links (optional)' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'socialLinks',
          label: false,
          type: 'array',
          maxRows: 3,
          labels: { singular: { id: 'Tautan', en: 'Link' }, plural: { id: 'Tautan', en: 'Links' } },
          admin: { description: { id: 'Postingan karya ini di Instagram, TikTok, dll. Tampil sebagai tombol "Lihat di …".', en: 'Shown as "View on …" buttons.' } },
          fields: [
            { name: 'platform', label: { id: 'Platform', en: 'Platform' }, type: 'select', required: true, options: socialPlatforms.map((value) => ({ value, label: socialLabels[value] })) },
            { name: 'url', label: { id: 'Alamat postingan', en: 'Post URL' }, type: 'text', required: true, maxLength: 300, validate: (value: unknown) => /^https:\/\/[^\s]+$/.test(String(value ?? '')) || 'Awali dengan https://' },
          ],
        },
      ],
    },
    {
      name: 'gallery',
      label: { id: 'Galeri karya', en: 'Gallery' },
      type: 'array',
      maxRows: 24,
      labels: { singular: { id: 'Gambar', en: 'Image' }, plural: { id: 'Gambar', en: 'Images' } },
      admin: { description: { id: 'Gambar atau video tambahan untuk halaman karya, urut dari atas. Seret untuk mengubah urutan.', en: 'More images or videos for the project page.' } },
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
      admin: { position: 'sidebar', components: { Field: { path: '@/components/content-panel/slug-field#SlugField', clientProps: { from: 'title', max: 90 } } }, description: { id: 'Bagian akhir alamat halaman karya, terisi otomatis dari judul dan bisa diubah: huruf kecil dan tanda hubung, mis. identitas-kopi-senja.', en: 'Filled from the title; lowercase and hyphens.' } },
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
      admin: { position: 'sidebar', description: { id: 'Pilar layanan yang dikerjakan; dipakai sebagai filter di halaman Portofolio.', en: 'Service pillars; used as filters on /work.' } },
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
