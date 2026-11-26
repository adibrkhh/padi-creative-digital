import type { CollectionBeforeOperationHook, CollectionConfig } from 'payload'
import { can } from '../domain/access'
import { allow, subjectForRequest } from '../server/access/payload-access'
import { storageVisibilities } from '../storage/object-storage'

export function validateStorageKey(value: null | string | undefined) {
  if (value === null || value === undefined || value === '') return true

  const segments = value.split('/')
  const unsafe = value !== value.trim()
    || value.startsWith('/')
    || value.includes('\\')
    || segments.includes('..')
    || /[\u0000-\u001F\u007F]/.test(value)
    || /^[a-z][a-z\d+.-]*:\/\//i.test(value)

  return unsafe ? 'Storage key must be a relative, normalized object key.' : true
}

// M01: optional trim of empty edges (logos), applied to the uploaded image
// before Payload stores it and builds the smaller sizes. Skips SVG and GIF.
export const trimUploadedImage: CollectionBeforeOperationHook = async ({ args, operation }) => {
  const file = args.req?.file
  const wantsTrim = Boolean(('data' in args ? (args.data as { trimEdges?: unknown } | undefined) : undefined)?.trimEdges)
  if (!wantsTrim || (operation !== 'create' && operation !== 'update') || !file?.data?.length) return args
  if (!/^image\/(png|jpeg|webp)$/.test(file.mimetype)) return args
  try {
    const { default: sharp } = await import('sharp')
    const { data, info } = await sharp(file.data).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
    file.data = data
    file.size = info.size
  } catch {
    // Untrimmable image (e.g. nothing to trim): keep the original.
  }
  return args
}

export const Media: CollectionConfig = {
  slug: 'media',
  // F04c: stored effective permissions (F04a); public delivery of approved
  // media is decided at CMS activation, so anonymous reads stay denied.
  access: {
    create: allow('content.write'),
    delete: allow('content.publish'),
    // C01: website media marked public can be shown to visitors; private
    // media and every draft stay limited to content readers.
    read: async ({ req }) => (can(await subjectForRequest(req), 'content.read') ? true : { visibility: { equals: 'public' } }),
    update: allow('content.write'),
  },
  labels: { singular: { id: 'Media', en: 'Media' }, plural: { id: 'Media', en: 'Media' } },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'filename',
    group: { id: 'Konten website', en: 'Website content' },
    defaultColumns: ['filename', 'visibility', 'updatedAt'],
  },
  fields: [
    {
      name: 'alt',
      type: 'group',
      label: { id: 'Teks alternatif (untuk pembaca layar)', en: 'Alternative text' },
      fields: [
        { name: 'indonesia', label: 'Indonesia', type: 'text', required: true, maxLength: 300 },
        { name: 'english', label: 'English', type: 'text', required: true, maxLength: 300 },
      ],
    },
    // T01: English alternative text from the Indonesian one (DeepL), reviewed before saving.
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { pair: { from: 'alt.indonesia', to: 'alt.english' } } } } } },
    {
      name: 'trimEdges',
      label: { id: 'Pangkas ruang kosong di tepi (untuk logo)', en: 'Trim empty edges (for logos)' },
      type: 'checkbox',
      defaultValue: false,
      admin: { description: { id: 'Centang sebelum mengunggah logo: tepi kosong atau transparan dipangkas, sehingga logo tampil penuh di header.', en: 'Tick before uploading a logo: empty or transparent edges are trimmed.' } },
    },
    {
      name: 'visibility',
      label: { id: 'Visibilitas', en: 'Visibility' },
      type: 'select',
      defaultValue: 'public',
      admin: { description: { id: 'Publik: boleh tampil di website. Privat: hanya untuk tim.', en: 'Public: may appear on the website. Private: team only.' } },
      options: storageVisibilities.map((value) => ({ value, label: value === 'public' ? { id: 'Publik', en: 'Public' } : { id: 'Privat', en: 'Private' } })),
      required: true,
    },
    {
      name: 'storageKey',
      type: 'text',
      admin: {
        description: 'Provider-neutral object key. It must remain inside the active environment prefix.',
        readOnly: true,
        hidden: true, // Technical; editors never need it (C01).
      },
      index: true,
      maxLength: 1024,
      validate: validateStorageKey,
    },
  ],
  timestamps: true,
  hooks: { beforeOperation: [trimUploadedImage] },
  upload: {
    bulkUpload: false,
    disableLocalStorage: true,
    filesRequiredOnCreate: true,
    mimeTypes: ['image/*', 'video/*'],
    pasteURL: false,
    // M01: originals are capped at 2560 px on the long side (the browser
    // already shrinks large photos before upload); smaller WebP versions are
    // made for cards and the panel, so visitors download what their screen needs.
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 480, fit: 'inside', withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'card', width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumbnail',
  },
}
