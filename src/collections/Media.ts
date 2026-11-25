import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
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
    read: allow('content.read'),
    update: allow('content.write'),
  },
  admin: {
    useAsTitle: 'filename',
  },
  fields: [
    {
      name: 'alt',
      type: 'group',
      fields: [
        { name: 'indonesia', type: 'text', required: true, maxLength: 300 },
        { name: 'english', type: 'text', required: true, maxLength: 300 },
      ],
    },
    {
      name: 'visibility',
      type: 'select',
      defaultValue: 'private',
      options: [...storageVisibilities],
      required: true,
    },
    {
      name: 'storageKey',
      type: 'text',
      admin: {
        description: 'Provider-neutral object key. It must remain inside the active environment prefix.',
        readOnly: true,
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
