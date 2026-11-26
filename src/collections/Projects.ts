import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, readPublishedOrDrafts, revalidateHomepage } from '../server/access/content-access'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Portfolio projects (PRD 04/12). The homepage shows up to six published
// projects marked "Unggulan", in manual order.
export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: { id: 'Karya', en: 'Project' }, plural: { id: 'Karya', en: 'Projects' } },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'featured', 'order', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: { id: 'Portofolio PAdi. Karya yang sudah dipublikasikan dan dicentang Unggulan tampil di bagian Karya Pilihan (Selected Works) beranda, maksimal 6, urut berdasarkan Urutan. Di versi English, karya tampil setelah judulnya diisi dalam bahasa Inggris (pakai tombol terjemahan DeepL).', en: 'Featured projects appear in the homepage Selected Works (up to 6, sorted by Order).' },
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
    // T01: English drafts from the Indonesian copy (DeepL), reviewed before publishing.
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'projects' } } } } },
    { name: 'title', label: { id: 'Judul', en: 'Title' }, type: 'text', localized: true, required: true, maxLength: 120 },
    { name: 'category', label: { id: 'Kategori', en: 'Category' }, type: 'text', localized: true, required: true, maxLength: 60 },
    { name: 'summary', label: { id: 'Ringkasan', en: 'Summary' }, type: 'textarea', localized: true, maxLength: 300 },
    {
      name: 'poster',
      label: { id: 'Gambar utama', en: 'Poster image' },
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { contains: 'image' } },
    },
    {
      name: 'video',
      label: { id: 'Video pratinjau (opsional)', en: 'Preview video (optional)' },
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'video' } },
    },
    {
      name: 'slug',
      label: { id: 'Alamat halaman (slug)', en: 'Slug' },
      type: 'text',
      required: true,
      unique: true,
      index: true,
      maxLength: 80,
      admin: { position: 'sidebar', description: { id: 'Bagian akhir alamat halaman karya: huruf kecil dan tanda hubung, mis. identitas-kopi-senja.', en: 'Lowercase and hyphens, e.g. coffee-brand-identity.' } },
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
    { name: 'featured', label: { id: 'Unggulan di beranda', en: 'Featured on homepage' }, type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'order', label: { id: 'Urutan', en: 'Order' }, type: 'number', defaultValue: 100, min: 0, max: 9999, admin: { position: 'sidebar', description: { id: 'Angka kecil tampil lebih dulu.', en: 'Lower numbers come first.' } } },
  ],
}
