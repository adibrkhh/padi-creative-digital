import type { Field, GlobalConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, revalidateHomepage } from '../server/access/content-access'
import { previewLink, previewLocale } from '../lib/preview-path'

const pathPattern = /^\/[a-z0-9\-/]*$/

const cta = (name: string, label: { id: string; en: string }, description: { id: string; en: string }): Field => ({
  name,
  label,
  type: 'group',
  admin: { description },
  fields: [
    { name: 'label', label: { id: 'Teks tombol', en: 'Button text' }, type: 'text', localized: true, required: true, maxLength: 40 },
    {
      name: 'path',
      label: { id: 'Tautan tombol', en: 'Button link' },
      type: 'text',
      required: true,
      maxLength: 120,
      admin: { description: { id: 'Halaman yang dibuka saat tombol ditekan, diawali garis miring, mis. /work (Karya) atau /contact (Kontak).', en: 'The page the button opens, starting with a slash, e.g. /work or /contact.' } },
      validate: (value: unknown) => (typeof value === 'string' && pathPattern.test(value)) || 'Awali dengan / dan gunakan huruf kecil.',
    },
  ],
})

// Homepage Hero (PRD 03/12): copy in two languages and up to three media slots.
export const Hero: GlobalConfig = {
  slug: 'hero',
  label: { id: 'Hero beranda', en: 'Homepage hero' },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (_doc, { locale }) => previewLink(`/${previewLocale(locale)}`),
    group: { id: 'Konten website', en: 'Website content' },
    hideAPIURL: true,
    description: {
      id: 'Bagian paling atas halaman beranda, yang pertama dilihat pengunjung: teks kecil, judul besar, kalimat penjelas, dua tombol, dan galeri gambar/video. Pengunjung hanya melihat versi yang sudah dipublikasikan.',
      en: 'The top of the homepage, the first thing visitors see. Visitors only see the published version.',
    },
  },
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
    // T01: English drafts from the Indonesian copy (DeepL), reviewed before publishing.
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'hero' } } } } },
    { name: 'kicker', label: { id: 'Teks kecil di atas judul', en: 'Small text above the heading' }, type: 'text', localized: true, maxLength: 60, admin: { description: { id: 'Opsional, mis. Studio Kreatif Digital.', en: 'Optional, e.g. Creative Digital Studio.' } } },
    { name: 'heading', label: { id: 'Judul besar', en: 'Main heading' }, type: 'text', localized: true, required: true, maxLength: 120, admin: { description: { id: 'Kalimat utama beranda, mis. Ide kreatif. Dampak nyata.', en: 'The main homepage line.' } } },
    { name: 'descriptor', label: { id: 'Kalimat penjelas', en: 'Supporting text' }, type: 'textarea', localized: true, maxLength: 240, admin: { description: { id: '1–2 kalimat di bawah judul tentang apa yang PAdi kerjakan (maksimal 240 karakter).', en: '1–2 sentences under the heading (up to 240 characters).' } } },
    cta('primaryCta', { id: 'Tombol pertama', en: 'First button' }, { id: 'Tombol yang paling menonjol, mis. Jelajahi Karya → /work.', en: 'The most prominent button, e.g. Explore Our Work → /work.' }),
    cta('secondaryCta', { id: 'Tombol kedua', en: 'Second button' }, { id: 'Tombol pendamping, mis. Diskusikan Proyek → /contact.', en: 'The companion button, e.g. Discuss a Project → /contact.' }),
    {
      name: 'media',
      label: { id: 'Galeri gambar/video (maksimal 3)', en: 'Image/video gallery (up to 3)' },
      type: 'array',
      maxRows: 3,
      admin: { description: { id: 'Boleh dikosongkan: beranda otomatis memakai Gambar utama 3 karya Unggulan teratas. Isi hanya bila ingin gambar/video lain (tampil bergantian di samping judul).', en: 'Shown in turn beside the heading. Pick from Media or upload here.' } },
      labels: { singular: { id: 'Media', en: 'Media' }, plural: { id: 'Media', en: 'Media' } },
      fields: [
        { name: 'file', label: { id: 'Gambar atau video', en: 'Image or video' }, type: 'upload', relationTo: 'media', required: true },
        { name: 'poster', label: { id: 'Gambar sampul video (opsional)', en: 'Video cover image (optional)' }, type: 'upload', relationTo: 'media', admin: { description: { id: 'Untuk video saja: gambar yang tampil sebelum video diputar.', en: 'Video only: the image shown before it plays.' } }, filterOptions: { mimeType: { contains: 'image' } } },
      ],
    },
  ],
}
