import type { CollectionConfig } from 'payload'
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
  upload: {
    bulkUpload: false,
    disableLocalStorage: true,
    filesRequiredOnCreate: true,
    mimeTypes: ['image/*', 'video/*'],
    pasteURL: false,
  },
}
