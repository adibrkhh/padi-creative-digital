import type { CollectionBeforeOperationHook, CollectionConfig } from 'payload'
import { can } from '../domain/access'
import { allow, subjectForRequest } from '../server/access/payload-access'
import { storageVisibilities } from '../storage/object-storage'
import { subjectFromTrim } from '../domain/content/portrait-frame'
import { returnAfterCreate } from './return-after-create'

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
// C06: for every photo it also records where the subject is (the area that
// differs from a plain background), without changing the file, so portraits
// of any size can be framed alike on the website.
export const trimUploadedImage: CollectionBeforeOperationHook = async ({ args, operation }) => {
  const file = args.req?.file
  if ((operation !== 'create' && operation !== 'update') || !file?.data?.length) return args
  if (!/^image\/(png|jpeg|webp)$/.test(file.mimetype)) return args
  const data = 'data' in args ? (args.data as { trimEdges?: unknown; subject?: unknown } | undefined) : undefined
  try {
    const { default: sharp } = await import('sharp')
    if (data?.trimEdges) {
      const trimmed = await sharp(file.data).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
      file.data = trimmed.data
      file.size = trimmed.info.size
    }
    if (data) {
      // Upright first (camera orientation), then trim a plain background.
      const upright = await sharp(file.data).rotate().toBuffer({ resolveWithObject: true })
      const { info } = await sharp(upright.data).trim({ threshold: 30 }).toBuffer({ resolveWithObject: true })
      data.subject = subjectFromTrim(upright.info, info) ?? { x: null, y: null, w: null, h: null }
    }
  } catch {
    // Untrimmable image (e.g. nothing to trim): keep the original as it is.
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
    // S01: the picker shows what the picture is, and finds it by that text too.
    defaultColumns: ['filename', 'alt.indonesia', 'updatedAt'],
    listSearchableFields: ['filename', 'alt.indonesia', 'alt.english'],
  },
  fields: [
    returnAfterCreate(),
    {
      name: 'alt',
      type: 'group',
      label: { id: 'Teks alternatif (untuk pembaca layar)', en: 'Alternative text' },
      fields: [
        { name: 'indonesia', label: 'Indonesia', type: 'text', required: true, maxLength: 300 },
        // S01 (Adi, 2026-11-30): optional; the English pages use the Indonesian text while empty.
        { name: 'english', label: 'English (opsional)', type: 'text', maxLength: 300, admin: { description: 'Kosongkan bila tidak sempat: halaman English memakai teks Indonesia. Atau tekan "Terjemahkan dari Indonesia".' } },
      ],
    },
    // T01: English alternative text from the Indonesian one (DeepL), reviewed before saving.
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { pair: { from: 'alt.indonesia', to: 'alt.english' } } } } } },
    // Logos only: tucked away so a photo upload does not suggest it.
    {
      type: 'collapsible',
      label: { id: 'Khusus logo (abaikan untuk foto)', en: 'Logos only (ignore for photos)' },
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'trimEdges',
          label: { id: 'Pangkas ruang kosong di tepi logo', en: 'Trim empty edges of a logo' },
          type: 'checkbox',
          defaultValue: false,
          admin: { description: { id: 'Hanya untuk logo: centang sebelum mengunggah agar tepi kosong atau transparan dipangkas dan logo tampil penuh di header. Jangan dicentang untuk foto (foto orang dibingkai otomatis di website).', en: 'Logos only: tick before uploading to trim empty or transparent edges. Leave it off for photos.' } },
        },
      ],
    },
    // C06: where the person is in a photo (fractions of the image), found on
    // upload; used to frame portraits alike. Technical, never edited.
    {
      name: 'subject',
      type: 'group',
      admin: { hidden: true },
      fields: [
        { name: 'x', type: 'number' },
        { name: 'y', type: 'number' },
        { name: 'w', type: 'number' },
        { name: 'h', type: 'number' },
      ],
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
