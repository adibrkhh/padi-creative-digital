import type { CollectionConfig } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, revalidateHomepage } from '../server/access/content-access'
import { permissionField, readApprovedOrInternal, requireApprovedToPublish } from './consent'
import { returnAfterCreate } from './return-after-create'

// PRD 07 Selected Testimonials (C02b): real quotes only, with documented
// consent; the homepage shows up to three published, approved quotes and
// hides the block when there are none.
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: { id: 'Testimoni', en: 'Testimonial' }, plural: { id: 'Testimoni', en: 'Testimonials' } },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'speaker',
    defaultColumns: ['speaker', 'attribution', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: {
      id: 'Kutipan asli dari klien, tampil di bawah logo klien (maksimal 3). Hanya kutipan dengan persetujuan tertulis ("Disetujui") yang bisa dipublikasikan. Jangan mengubah makna kutipan.',
      en: 'Real client quotes (up to 3 on the homepage); publishing needs approved consent.',
    },
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: readApprovedOrInternal,
    readVersions: allow('content.read'),
    create: allow('content.write'),
    update: allow('content.write'),
    delete: allow('content.publish'),
  },
  hooks: { beforeChange: [guardPublish, requireApprovedToPublish], afterChange: [revalidateHomepage], afterDelete: [revalidateHomepage as never] },
  // Drag and drop in the list sets the homepage order (Payload `orderable`).
  orderable: true,
  fields: [
    returnAfterCreate(true),
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'testimonials' } } } } },
    {
      name: 'quote',
      label: { id: 'Kutipan', en: 'Quote' },
      type: 'textarea',
      localized: true,
      required: true,
      maxLength: 400,
      admin: { description: { id: 'Tulis persis seperti yang disetujui. Terjemahan juga perlu disetujui pemberi kutipan.', en: 'Exactly as approved; translations need approval too.' } },
    },
    {
      name: 'originalLanguage',
      label: { id: 'Bahasa asli kutipan', en: 'Original language' },
      type: 'select',
      required: true,
      defaultValue: 'id',
      options: [
        { value: 'id', label: { id: 'Indonesia', en: 'Indonesian' } },
        { value: 'en', label: { id: 'English', en: 'English' } },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'speaker', label: { id: 'Nama pemberi kutipan', en: 'Speaker' }, type: 'text', required: true, maxLength: 80 },
    { name: 'attribution', label: { id: 'Jabatan & perusahaan', en: 'Role & company' }, type: 'text', localized: true, required: true, maxLength: 120, admin: { description: { id: 'Sesuai yang disetujui, mis. "Pemilik, Kopi Senja".', en: 'As approved, e.g. "Owner, Kopi Senja".' } } },
    // S01 (Adi, 2026-11-30): not shown on the website; "Jabatan & perusahaan" names the company. Kept hidden.
    { name: 'client', label: { id: 'Klien terkait (opsional)', en: 'Related client (optional)' }, type: 'relationship', relationTo: 'clients', admin: { hidden: true } },
    permissionField(
      { id: 'Persetujuan kutipan', en: 'Consent for the quote' },
      { id: 'Wajib: kutipan baru bisa dipublikasikan setelah statusnya "Disetujui".', en: 'Required: publishing needs approved consent.' },
    ),
  ],
}
