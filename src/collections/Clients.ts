import type { CollectionConfig } from 'payload'
import { clientCategories } from '../content/contracts/homepage'
import { allow } from '../server/access/payload-access'
import { guardPublish, revalidateHomepage } from '../server/access/content-access'
import { permissionField, readApprovedOrInternal, requireApprovedToPublish } from './consent'
import { returnAfterCreate } from './return-after-create'

// PRD 07 Clients & Experience (C02b): logos by attribution category. Founder
// experience is never presented as studio work; logos need documented permission.
export const Clients: CollectionConfig = {
  slug: 'clients',
  labels: { singular: { id: 'Klien', en: 'Client' }, plural: { id: 'Klien', en: 'Clients' } },
  admin: {
    hideAPIURL: true,
    useAsTitle: 'name',
    defaultColumns: ['name', '_status', 'updatedAt'],
    group: { id: 'Konten website', en: 'Website content' },
    description: {
      id: 'Logo di bagian "Klien & Pengalaman" beranda: cukup nama, logo, dan izin. Logo hanya tampil jika izinnya "Disetujui" dan sudah dipublikasikan.',
      en: 'Logos in the homepage "Clients & Experience" section; shown only when permission is approved and published.',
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
    { name: 'name', label: { id: 'Nama klien / brand', en: 'Client / brand name' }, type: 'text', required: true, maxLength: 80, admin: { description: { id: 'Dipakai sebagai teks alternatif logo.', en: 'Used as the logo alternative text.' } } },
    {
      name: 'logo',
      label: { id: 'Logo', en: 'Logo' },
      type: 'upload',
      relationTo: 'media',
      required: true,
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: { id: 'PNG atau SVG berlatar transparan. Centang "Pangkas ruang kosong" saat mengunggah.', en: 'Transparent PNG or SVG.' } },
    },
    {
      name: 'category',
      label: { id: 'Kategori', en: 'Category' },
      type: 'select',
      // S01 (Adi, 2026-11-30): the grid shows logos only, so the category is
      // no longer asked; stored values are kept.
      admin: { hidden: true },
      options: [
        { value: clientCategories[0], label: { id: 'Klien Studio', en: 'Studio Client' } },
        { value: clientCategories[1], label: { id: 'Pengalaman Founder', en: 'Founder Experience' } },
        { value: clientCategories[2], label: { id: 'Kolaborasi Kreatif', en: 'Creative Collaboration' } },
      ],
    },
    {
      name: 'url',
      label: { id: 'Situs web (opsional)', en: 'Website (optional)' },
      type: 'text',
      maxLength: 200,
      validate: (value: unknown) => !value || /^https:\/\/\S+$/.test(String(value)) || 'Awali dengan https://',
    },
    // S01: set once, from the project (Karya → Klien); kept hidden here.
    { name: 'project', label: { id: 'Karya terkait (opsional)', en: 'Related project (optional)' }, type: 'relationship', relationTo: 'projects', admin: { hidden: true } },
    permissionField(
      { id: 'Izin menampilkan logo', en: 'Permission to show the logo' },
      { id: 'Wajib: logo baru bisa dipublikasikan setelah statusnya "Disetujui".', en: 'Required: publishing needs an approved permission.' },
    ),
  ],
}
