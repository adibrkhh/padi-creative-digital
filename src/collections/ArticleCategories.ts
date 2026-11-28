import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { returnAfterCreate } from './return-after-create'
import { revalidateHomepage } from '../server/access/content-access'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// Article categories (PRD 10/12, C03b): a short list the editors keep
// themselves (e.g. one per service pillar). Shown on article cards and, from
// P03, as filters on /insights. No drafts: a category only appears through
// its published articles.
export const ArticleCategories: CollectionConfig = {
  slug: 'article-categories',
  labels: { singular: { id: 'Kategori artikel', en: 'Article category' }, plural: { id: 'Kategori artikel', en: 'Article categories' } },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: { id: 'Konten website', en: 'Website content' },
    description: { id: 'Kategori untuk artikel, mis. Pemasaran Digital atau Desain & Branding. Seret untuk mengatur urutan filter di halaman Artikel.', en: 'Categories for articles; drag to set the filter order.' },
  },
  access: {
    read: () => true,
    create: allow('content.write'),
    update: allow('content.write'),
    delete: allow('content.publish'),
  },
  hooks: { afterChange: [revalidateHomepage], afterDelete: [revalidateHomepage as never] },
  orderable: true,
  fields: [
    // Back to the list once a new category is created (Adi, 2026-11-28).
    returnAfterCreate(),
    { name: 'name', label: { id: 'Nama kategori', en: 'Name' }, type: 'text', localized: true, required: true, maxLength: 60 },
    {
      name: 'slug',
      label: { id: 'Alamat (slug)', en: 'Slug' },
      type: 'text',
      required: true,
      unique: true,
      index: true,
      maxLength: 60,
      admin: { components: { Field: { path: '@/components/content-panel/slug-field#SlugField', clientProps: { from: 'name', max: 60 } } }, description: { id: 'Terisi otomatis dari nama dan bisa diubah: huruf kecil dan tanda hubung, mis. pemasaran-digital. Sama untuk kedua bahasa.', en: 'Filled from the name; lowercase and hyphens; shared by both languages.' } },
      validate: (value: unknown) => (typeof value === 'string' && slugPattern.test(value)) || 'Gunakan huruf kecil, angka, dan tanda hubung.',
    },
  ],
}
