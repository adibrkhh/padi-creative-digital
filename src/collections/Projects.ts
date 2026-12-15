import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, readPublishedOrDrafts, revalidateHomepage } from '../server/access/content-access'
import { servicePillarKeys } from '../content/contracts/homepage'
import { previewLink, previewLocale } from '../lib/preview-path'
import { returnAfterCreate } from './return-after-create'
import { pillarLabels } from '../domain/content/service-pillars'
import { isFullVideoUrl } from '../domain/content/work-format'
import { slugify } from '../domain/content/slug'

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
    defaultColumns: ['title', 'format', 'featured', 'order', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: { id: 'Isi bagian 1–3, lalu Publikasikan. Bagian lain opsional.', en: 'Featured projects appear in the homepage Selected Works (up to 6, sorted by Order).' },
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
    // P08 (Adi, 2026-12-11): the form in the order people think of a piece of
    // work — what it is, its file, a few words, then optional extras — with
    // the technical settings folded away. Collapsibles only arrange the form;
    // the stored data is unchanged.
    {
      type: 'collapsible',
      label: { id: '1 · Karya', en: '1 · Work' },
      fields: [
        { name: 'title', label: { id: 'Judul', en: 'Title' }, type: 'text', localized: true, required: true, maxLength: 120, admin: { placeholder: { id: 'mis. Video promosi Kopi Senja', en: 'e.g. Coffee shop promo video' } } },
        // P06/P08: groups the work on /work (portrait videos, photos, designs).
        {
          name: 'format',
          label: { id: 'Jenis karya', en: 'Format' },
          type: 'radio',
          options: [
            { value: 'video', label: { id: 'Video', en: 'Video' } },
            { value: 'photo', label: { id: 'Foto', en: 'Photo' } },
            { value: 'design', label: { id: 'Desain', en: 'Design' } },
          ],
          admin: { layout: 'horizontal', description: { id: 'Menentukan kelompoknya di halaman Portofolio.', en: 'Groups the work on /work.' } },
        },
      ],
    },
    {
      type: 'collapsible',
      label: { id: '2 · File', en: '2 · File' },
      fields: [
        {
          name: 'video',
          label: { id: 'Video', en: 'Video' },
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'video' } },
          admin: {
            // Shown/hidden in the browser as soon as the format is chosen (no server round trip).
            components: { Field: '@/components/content-panel/format-fields#VideoUploadField' },
            description: { id: 'MP4, sebaiknya tegak (9:16). Diputar tanpa suara di kartu; pengunjung bisa menyalakan suara dan menekan "Tonton lengkap". Tidak perlu gambar terpisah: bingkai pertama video menjadi sampulnya.', en: 'MP4, ideally portrait. Plays muted on the card; its first frame is the cover.' },
          },
        },
        {
          name: 'poster',
          label: { id: 'Gambar', en: 'Image' },
          type: 'upload',
          relationTo: 'media',
          filterOptions: { mimeType: { contains: 'image' } },
          // P08: a picture is needed only when there is no video.
          validate: (value: unknown, { data }: { data?: Record<string, unknown> }) => Boolean(value) || Boolean(data?.video) || 'Unggah gambarnya, atau videonya (untuk karya video).',
          admin: { description: { id: 'Wajib untuk Foto dan Desain. Untuk Video boleh dikosongkan; isi hanya bila ingin sampul lain dari bingkai pertama video.', en: 'Required for photos and designs; optional cover for a video.' } },
        },
        {
          name: 'fullVideoUrl',
          label: { id: 'Tautan video lengkap (opsional)', en: 'Full video link (optional)' },
          type: 'text',
          maxLength: 500,
          admin: {
            components: { Field: '@/components/content-panel/format-fields#FullVideoUrlField' },
            description: { id: 'Hanya bila video lengkapnya ada di YouTube, Instagram, TikTok, dll. Kosongkan: "Tonton lengkap" memutar video yang diunggah.', en: 'Only when the full video lives on YouTube, Instagram, TikTok, etc.' },
          },
          validate: (value: unknown) => !value || isFullVideoUrl(value) || 'Isi alamat lengkap yang diawali https://',
        },
        {
          name: 'gallery',
          label: { id: 'File tambahan (opsional)', en: 'More files (optional)' },
          type: 'array',
          maxRows: 24,
          labels: { singular: { id: 'File', en: 'File' }, plural: { id: 'File', en: 'Files' } },
          admin: { initCollapsed: true, description: { id: 'Gambar atau video lain untuk halaman karya, tampil di bawah file utama. Seret untuk mengubah urutan.', en: 'More images or videos for the project page.' } },
          fields: [
            { name: 'media', label: { id: 'Gambar / video', en: 'Image / video' }, type: 'upload', relationTo: 'media', required: true },
            { name: 'caption', label: { id: 'Keterangan (opsional)', en: 'Caption (optional)' }, type: 'text', localized: true, maxLength: 160 },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: { id: '3 · Keterangan', en: '3 · Details' },
      fields: [
        {
          name: 'services',
          label: { id: 'Layanan', en: 'Services' },
          type: 'select',
          hasMany: true,
          options: servicePillarKeys.map((key) => ({ value: key, label: pillarLabels[key] })),
          admin: { components: { Field: { path: '@/components/content-panel/choice-fields#ServicesChecklist', clientProps: { label: 'Layanan', options: servicePillarKeys.map((key) => ({ value: key, label: pillarLabels[key].id })), description: 'Pilih minimal satu. Tampil sebagai label kartu dan filter di Portofolio.' } } } },
        },
        { name: 'summary', label: { id: 'Ringkasan (opsional)', en: 'Summary (optional)' }, type: 'textarea', localized: true, maxLength: 300, admin: { description: { id: '1–2 kalimat di halaman karya.', en: 'One or two sentences on the project page.' } } },
        {
          type: 'row',
          fields: [
            { name: 'year', label: { id: 'Tahun (opsional)', en: 'Year (optional)' }, type: 'text', maxLength: 4, admin: { width: '30%', placeholder: '2026' }, validate: (value: unknown) => !value || /^\d{4}$/.test(String(value)) || 'Isi 4 digit tahun, mis. 2026.' },
            {
              name: 'client',
              label: { id: 'Klien (opsional)', en: 'Client (optional)' },
              type: 'relationship',
              relationTo: 'clients',
              admin: { width: '70%', description: { id: 'Nama klien tampil hanya bila izin logonya Disetujui dan sudah terbit.', en: 'Shown only when the client entry is approved and published.' } },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: { id: '4 · Cerita proyek (opsional)', en: '4 · Project story (optional)' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'template',
          label: { id: 'Tampilan halaman', en: 'Page template' },
          type: 'select',
          defaultValue: 'visual',
          options: [
            { value: 'visual', label: { id: 'Visual Showcase', en: 'Visual Showcase' } },
            { value: 'case', label: { id: 'Case Study', en: 'Case Study' } },
          ],
          admin: { components: { Field: { path: '@/components/content-panel/choice-fields#StoryToggle', clientProps: { label: 'Tambahkan cerita proyek di halaman karya', description: 'Untuk karya yang ingin diceritakan: tantangan, pendekatan, yang dikerjakan, dan hasilnya.' } } } },
        },
        // P01: Case Study sections. Results only when verifiable and approved
        // (PRD 04; AGENTS rule 4).
        {
          name: 'caseStudy',
          label: { id: 'Studi kasus', en: 'Case study' },
          type: 'group',
          admin: { hideGutter: true, condition: (data) => isCaseStudy(data), description: { id: 'Kosongkan bagian yang tidak relevan.', en: 'Leave unused parts empty.' } },
          fields: [
            { name: 'challenge', label: { id: 'Tantangan', en: 'Challenge' }, type: 'textarea', localized: true, maxLength: 1200 },
            { name: 'approach', label: { id: 'Pendekatan', en: 'Approach' }, type: 'textarea', localized: true, maxLength: 1200 },
            { name: 'solution', label: { id: 'Yang kami kerjakan', en: 'What we did' }, type: 'textarea', localized: true, maxLength: 1500 },
            { name: 'outcome', label: { id: 'Hasil', en: 'Outcome' }, type: 'textarea', localized: true, maxLength: 800, admin: { description: { id: 'Hanya hasil yang benar dan disetujui klien. Jangan menulis angka yang tidak bisa dibuktikan.', en: 'Only verifiable, approved results.' } } },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: { id: '5 · Beranda', en: '5 · Homepage' },
      fields: [
        { name: 'featured', label: { id: 'Tampilkan di beranda (Karya Pilihan)', en: 'Show on the homepage (Selected Works)' }, type: 'checkbox', defaultValue: false, admin: { description: { id: 'Maksimal 6 karya; urutannya diatur di Pengaturan lanjutan.', en: 'Up to 6; order under Advanced settings.' } } },
      ],
    },
    {
      type: 'collapsible',
      label: { id: 'Pengaturan lanjutan (opsional)', en: 'Advanced settings (optional)' },
      admin: { initCollapsed: true, description: { id: 'Biasanya tidak perlu diubah.', en: 'Usually left as is.' } },
      fields: [
        // S01: one choice instead of two; services name the work.
        { name: 'category', label: { id: 'Label di kartu', en: 'Card label' }, type: 'text', localized: true, maxLength: 60, admin: { description: { id: 'Kosong = nama Layanan pertama. Isi hanya bila ingin teks lain, mis. "Identitas Brand".', en: 'Empty: the first service name is shown.' } } },
        {
          name: 'slug',
          label: { id: 'Alamat halaman', en: 'Slug' },
          type: 'text',
          unique: true,
          index: true,
          maxLength: 80,
          admin: { components: { Field: { path: '@/components/content-panel/slug-field#SlugField', clientProps: { from: 'title', max: 90 } } }, description: { id: 'Terisi otomatis dari judul.', en: 'Filled from the title; lowercase and hyphens.' } },
          // P08: made from the title on the server when empty, so it works
          // while this section stays folded (the slug field is not mounted).
          hooks: { beforeValidate: [({ value, data, req }) => (typeof value === 'string' && value.trim()) || (typeof data?.title === 'string' && data.title.trim() ? slugify(data.title, req.locale === 'en' ? 'en' : 'id', 80) : value)] },
          validate: (value: unknown) => !value || (typeof value === 'string' && slugPattern.test(value)) || 'Gunakan huruf kecil, angka, dan tanda hubung.',
        },
        { name: 'order', label: { id: 'Urutan', en: 'Order' }, type: 'number', defaultValue: 100, min: 0, max: 9999, admin: { description: { id: 'Angka kecil tampil lebih dulu.', en: 'Lower numbers come first.' } } },
        {
          name: 'seo',
          label: { id: 'Tampilan di Google', en: 'Search appearance' },
          type: 'group',
          admin: { hideGutter: true, description: { id: 'Kosongkan untuk memakai judul dan ringkasan.', en: 'Leave empty to use the title and summary.' } },
          fields: [
            { name: 'title', label: { id: 'Judul di Google', en: 'Search title' }, type: 'text', localized: true, maxLength: 70 },
            { name: 'description', label: { id: 'Deskripsi di Google', en: 'Search description' }, type: 'textarea', localized: true, maxLength: 160 },
          ],
        },
      ],
    },
  ],
}
