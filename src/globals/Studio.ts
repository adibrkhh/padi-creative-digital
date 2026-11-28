import type { Field, GlobalConfig } from 'payload'
import { studioCopy } from '../content/adapters/static/homepage'
import { contentGlobalBase, sectionHeading, startWith, translateAssist } from './shared'
import { previewLink, previewLocale } from '../lib/preview-path'
import { socialLabels, socialPlatforms } from './SiteSettings'

// C06b: personal accounts besides LinkedIn (which has its own field).
const personalPlatforms = socialPlatforms.filter((platform) => platform !== 'linkedin')

// PRD 06 The Studio (C02a), C06 (Adi, 2026-11-28): the introduction and a
// list of the people behind PAdi, one carousel card each. The list can grow
// (Tambah Orang) and its order is the order of the cards. Poetrie is
// presented as Creative Partner only (PRD 06).
const personFields: Field[] = [
  { name: 'name', label: { id: 'Nama tampilan', en: 'Display name' }, type: 'text', required: true, maxLength: 40 },
  {
    name: 'role',
    label: { id: 'Jabatan', en: 'Role' },
    type: 'text',
    required: true,
    maxLength: 60,
    admin: { description: { id: 'Dalam bahasa Inggris untuk kedua bahasa (keputusan PRD 06).', en: 'English in both languages (PRD 06).' } },
  },
  { name: 'description', label: { id: 'Bio singkat (di kartu)', en: 'Short bio (on the card)' }, type: 'textarea', localized: true, required: true, maxLength: 200, admin: { description: { id: 'Satu-dua kalimat yang tampil di kartu.', en: 'One or two sentences shown on the card.' } } },
  {
    name: 'photo',
    label: { id: 'Foto potret', en: 'Portrait photo' },
    type: 'upload',
    relationTo: 'media',
    filterOptions: { mimeType: { contains: 'image' } },
    admin: { description: { id: 'Foto asli orang ini (bukan foto stok), potret tegak 4:5, latar polos. Tampil hitam-putih di website. Isi teks alternatif di Media. Selama kosong, kartu menampilkan inisial.', en: 'An authentic portrait (no stock photos), 4:5, plain background; shown in black and white. Initials show while empty.' } },
  },
  {
    name: 'bio',
    label: { id: 'Bio lengkap (opsional)', en: 'Full bio (optional)' },
    type: 'textarea',
    localized: true,
    maxLength: 900,
    admin: { description: { id: 'Tampil di jendela pop-up saat pengunjung menekan "Baca bio". Selama kosong, pop-up menampilkan bio singkat.', en: 'Shown in a pop-up with "Read bio". While empty, the pop-up shows the short bio.' } },
  },
  {
    name: 'linkedin',
    label: { id: 'Profil LinkedIn (opsional)', en: 'LinkedIn profile (optional)' },
    type: 'text',
    maxLength: 200,
    validate: (value: unknown) => !value || /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/\S+$/.test(String(value)) || 'Isi alamat profil LinkedIn lengkap, mis. https://www.linkedin.com/in/nama.',
  },
  {
    name: 'email',
    label: { id: 'Email (opsional)', en: 'Email (optional)' },
    type: 'email',
  },
  {
    name: 'socials',
    label: { id: 'Media sosial pribadi (opsional)', en: 'Personal social accounts (optional)' },
    labels: { singular: { id: 'Akun', en: 'Account' }, plural: { id: 'Akun', en: 'Accounts' } },
    type: 'array',
    maxRows: personalPlatforms.length,
    admin: { description: { id: 'Tampil sebagai ikon kecil di kartu, di samping LinkedIn dan email.', en: 'Shown as small icons on the card.' }, components: { RowLabel: '@/components/content-panel/row-label#TitleRowLabel' } },
    fields: [
      { name: 'platform', label: { id: 'Platform', en: 'Platform' }, type: 'select', required: true, options: personalPlatforms.map((value) => ({ value, label: socialLabels[value] })) },
      { name: 'url', label: { id: 'Alamat profil', en: 'Profile URL' }, type: 'text', required: true, maxLength: 200, validate: (value: unknown) => /^https:\/\/[^\s]+$/.test(String(value ?? '')) || 'Awali dengan https://' },
    ],
  },
]

const defaultPeople = studioCopy.id.people.map(({ name, role, description }) => ({ name, role, description }))

const people: Field = {
  name: 'people',
  label: { id: 'Orang di balik PAdi', en: 'People behind PAdi' },
  labels: { singular: { id: 'Orang', en: 'Person' }, plural: { id: 'Orang', en: 'People' } },
  type: 'array',
  minRows: 1,
  maxRows: 12,
  defaultValue: defaultPeople,
  admin: {
    description: {
      id: 'Satu kartu per orang, urut dari atas. Tekan "Tambah Orang" untuk menambah, seret untuk mengubah urutan, atau hapus lewat menu baris. Nama dan jabatan sama untuk kedua bahasa; bio diisi per bahasa.',
      en: 'One card per person, in this order. Add, reorder or remove rows. Names and roles are shared; bios are per language.',
    },
    components: { RowLabel: '@/components/content-panel/row-label#TitleRowLabel' },
  },
  fields: personFields,
}

export const Studio: GlobalConfig = {
  ...contentGlobalBase,
  slug: 'studio',
  label: { id: 'Studio', en: 'Studio' },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (_doc, { locale }) => previewLink(`/${previewLocale(locale)}#studio`),
    ...contentGlobalBase.admin,
    description: {
      id: 'Bagian "Tentang Kami" di beranda: perkenalan PAdi, lalu kartu Adi dan Poetrie yang bisa digeser (foto potret, bio, LinkedIn, email). Gunakan foto asli, bukan foto stok.',
      en: 'The homepage "About Us" section: introduction, then a carousel card per person (portrait, bio, LinkedIn, email).',
    },
  },
  fields: [
    translateAssist('studio'),
    ...sectionHeading((locale) => studioCopy[locale]),
    { name: 'intro1', label: { id: 'Paragraf perkenalan 1', en: 'Introduction paragraph 1' }, type: 'textarea', localized: true, required: true, maxLength: 400, defaultValue: startWith((locale) => studioCopy[locale].paragraphs[0]) },
    { name: 'intro2', label: { id: 'Paragraf perkenalan 2', en: 'Introduction paragraph 2' }, type: 'textarea', localized: true, maxLength: 400, defaultValue: startWith((locale) => studioCopy[locale].paragraphs[1] ?? '') },
    people,
    {
      name: 'portrait',
      label: { id: 'Foto Adi & Poetrie', en: 'Portrait of Adi & Poetrie' },
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      // C06: the leadership carousel shows one portrait per person; the
      // couple photo is kept (no data is lost) but no longer shown.
      admin: { hidden: true },
    },
  ],
}
