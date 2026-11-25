import type { Field, GlobalConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, revalidateHomepage } from '../server/access/content-access'

const pathPattern = /^\/[a-z0-9\-/]*$/

const cta = (name: string, label: { id: string; en: string }): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    { name: 'label', label: { id: 'Teks tombol', en: 'Button text' }, type: 'text', localized: true, required: true, maxLength: 40 },
    {
      name: 'path',
      label: { id: 'Tujuan', en: 'Destination' },
      type: 'text',
      required: true,
      maxLength: 120,
      admin: { description: { id: 'Alamat di dalam website, mis. /work atau /contact.', en: 'A path inside the site, e.g. /work.' } },
      validate: (value: unknown) => (typeof value === 'string' && pathPattern.test(value)) || 'Awali dengan / dan gunakan huruf kecil.',
    },
  ],
})

// Homepage Hero (PRD 03/12): copy in two languages and up to three media slots.
export const Hero: GlobalConfig = {
  slug: 'hero',
  label: { id: 'Hero beranda', en: 'Homepage hero' },
  admin: { group: { id: 'Konten website', en: 'Website content' }, hideAPIURL: true },
  versions: { drafts: true, max: 25 },
  access: {
    // Only content readers read the hero directly (a global cannot filter out
    // drafts per request). The website reads the published version on the
    // server (content adapter, draft: false).
    read: allow('content.read'),
    readVersions: allow('content.read'),
    update: allow('content.write'),
  },
  hooks: { beforeChange: [guardPublish], afterChange: [revalidateHomepage] },
  fields: [
    { name: 'kicker', label: { id: 'Label kecil', en: 'Kicker' }, type: 'text', localized: true, maxLength: 60 },
    { name: 'heading', label: { id: 'Judul', en: 'Heading' }, type: 'text', localized: true, required: true, maxLength: 120 },
    { name: 'descriptor', label: { id: 'Deskripsi', en: 'Descriptor' }, type: 'textarea', localized: true, maxLength: 240 },
    cta('primaryCta', { id: 'Tombol utama', en: 'Primary button' }),
    cta('secondaryCta', { id: 'Tombol kedua', en: 'Secondary button' }),
    {
      name: 'media',
      label: { id: 'Media (maksimal 3)', en: 'Media (up to 3)' },
      type: 'array',
      maxRows: 3,
      labels: { singular: { id: 'Media', en: 'Media' }, plural: { id: 'Media', en: 'Media' } },
      fields: [
        { name: 'file', label: { id: 'Gambar atau video', en: 'Image or video' }, type: 'upload', relationTo: 'media', required: true },
        { name: 'poster', label: { id: 'Poster video (opsional)', en: 'Video poster (optional)' }, type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } } },
      ],
    },
  ],
}
