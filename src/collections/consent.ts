import type { Access, CollectionBeforeChangeHook, Field, FieldAccess, Where } from 'payload'
import { ValidationError } from 'payload'
import { can } from '../domain/access'
import { subjectForRequest } from '../server/access/payload-access'
import { datePickerAdmin } from '../components/content-panel/date-picker'

// C02b (PRD 07): every client logo and testimonial carries a documented
// permission. Only "Disetujui" entries can be published or shown; the
// permission record (date, notes) is internal and never public.

export const permissionStatuses = ['pending', 'approved', 'declined'] as const

const internalOnly: FieldAccess = async ({ req }) => can(await subjectForRequest(req), 'content.read')

export const permissionField = (label: { id: string; en: string }, description: { id: string; en: string }): Field => ({
  name: 'permission',
  label,
  type: 'group',
  access: { read: internalOnly },
  admin: { description },
  fields: [
    {
      name: 'status',
      label: { id: 'Status izin', en: 'Permission status' },
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { value: 'pending', label: { id: 'Menunggu izin', en: 'Pending' } },
        { value: 'approved', label: { id: 'Disetujui', en: 'Approved' } },
        { value: 'declined', label: { id: 'Ditolak / ditarik', en: 'Declined / withdrawn' } },
      ],
    },
    {
      name: 'date',
      label: { id: 'Tanggal izin', en: 'Permission date' },
      type: 'date',
      admin: { date: datePickerAdmin, description: { id: 'Terisi otomatis hari ini saat status diubah ke Disetujui; bisa diubah.', en: 'Set to today when approved; editable.' } },
      // S01 (Adi, 2026-11-30): one step less when a permission is approved.
      hooks: { beforeChange: [({ value, siblingData }) => value || (siblingData?.status === 'approved' ? new Date().toISOString() : value)] },
    },
    { name: 'notes', label: { id: 'Catatan izin (internal)', en: 'Permission notes (internal)' }, type: 'textarea', maxLength: 1000, admin: { description: { id: 'Siapa yang memberi izin, lewat apa (email/chat), dan batasannya. Tidak pernah tampil di website.', en: 'Who approved, how, and any limits. Never shown on the website.' } } },
  ],
})

/** Published only with approved permission; visitors only see such entries. */
export const requireApprovedToPublish: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const publishing = (data as { _status?: string } | undefined)?._status === 'published'
  const status = (data as { permission?: { status?: string } } | undefined)?.permission?.status
    ?? (originalDoc as { permission?: { status?: string } } | undefined)?.permission?.status
  if (publishing && status !== 'approved') {
    throw new ValidationError({ errors: [{ message: 'Belum bisa dipublikasikan: ubah Status izin menjadi "Disetujui" setelah izin tertulis didapat.', path: 'permission.status' }] })
  }
  return data
}

const publicEntries: Where = { and: [{ _status: { equals: 'published' } }, { 'permission.status': { equals: 'approved' } }] }

export const readApprovedOrInternal: Access = async ({ req }) =>
  can(await subjectForRequest(req), 'content.read') ? true : publicEntries
