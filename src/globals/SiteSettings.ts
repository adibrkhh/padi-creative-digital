import type { GlobalConfig } from 'payload'
import { contentGlobalBase } from './shared'
import { allow } from '../server/access/payload-access'
import { revalidateHomepage } from '../server/access/content-access'
import { previewLink, previewLocale } from '../lib/preview-path'
import { formatWhatsAppDisplay, normalizeWhatsApp } from '../domain/crm/phone'

// Site settings (C02a, PRD 11/12): logo, browser icon, approved contact
// methods and verified social accounts. Empty entries never render (AGENTS
// rule 4: no invented contact data); the footer keeps its PENDING notes in
// development until they are filled.
export const socialPlatforms = ['instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads'] as const

export const socialLabels: Record<(typeof socialPlatforms)[number], string> = {
  instagram: 'Instagram', linkedin: 'LinkedIn', tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', behance: 'Behance', dribbble: 'Dribbble', x: 'X', threads: 'Threads',
}

const imageOnly = { mimeType: { contains: 'image' } }

export const SiteSettings: GlobalConfig = {
  ...contentGlobalBase,
  // O03 (PRD 14, Adi 2026-11-28): logo, contact details and social accounts
  // are system settings. Content readers may read them; only "Pengaturan
  // sistem" (system.manage) saves or publishes them. Adi can grant it to
  // another role in Peran & izin without code changes.
  access: {
    read: allow('content.read'),
    readVersions: allow('content.read'),
    update: allow('system.manage'),
  },
  // No content.publish check: system.manage alone decides, for drafts and publishing.
  hooks: { afterChange: [revalidateHomepage] },
  slug: 'site-settings',
  label: { id: 'Pengaturan situs', en: 'Site settings' },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (_doc, { locale }) => previewLink(`/${previewLocale(locale)}`),
    ...contentGlobalBase.admin,
    group: { id: 'Pengaturan', en: 'Settings' },
    description: {
      id: 'Logo, ikon tab browser, kontak, dan media sosial yang tampil di seluruh website. Kolom yang kosong tidak ditampilkan. Mengubah dan menerbitkan butuh izin Pengaturan sistem.',
      en: 'Logo, browser icon, contact details and social accounts used across the site. Empty fields are not shown.',
    },
  },
  fields: [
    {
      type: 'collapsible',
      label: { id: 'Logo & ikon', en: 'Logo & icon' },
      fields: [
        { name: 'logo', label: { id: 'Logo', en: 'Logo' }, type: 'upload', relationTo: 'media', filterOptions: imageOnly, admin: { description: { id: 'Tampil di header dan footer, ukurannya menyesuaikan otomatis. Gunakan SVG atau PNG berlatar transparan (bukan JPG berlatar putih) dan centang "Pangkas ruang kosong" saat mengunggah. Selama kosong, tampil tulisan "PAdi".', en: 'Shown in the header and footer. SVG or transparent PNG recommended.' } } },
        {
          name: 'logoSize',
          label: { id: 'Ukuran logo di header', en: 'Header logo size' },
          type: 'select',
          defaultValue: 'medium',
          options: [
            { value: 'small', label: { id: 'Kecil', en: 'Small' } },
            { value: 'medium', label: { id: 'Sedang', en: 'Medium' } },
            { value: 'large', label: { id: 'Besar', en: 'Large' } },
          ],
          admin: { description: { id: 'Logo otomatis menyesuaikan: tingginya tetap, lebarnya mengikuti bentuk logo. Pilih Besar untuk logo berbentuk persegi atau ikon.', en: 'Logos fit automatically: fixed height, width follows the shape.' } },
        },
        { name: 'logoDark', label: { id: 'Logo untuk tema gelap (opsional)', en: 'Logo for dark theme (optional)' }, type: 'upload', relationTo: 'media', filterOptions: imageOnly, admin: { description: { id: 'Versi terang dari logo untuk latar gelap. Kosongkan jika logo utama sudah terbaca di tema gelap.', en: 'A light version for dark backgrounds.' } } },
        { name: 'favicon', label: { id: 'Ikon tab browser (favicon)', en: 'Browser icon (favicon)' }, type: 'upload', relationTo: 'media', filterOptions: imageOnly, admin: { description: { id: 'Gambar persegi, minimal 512 × 512 px (PNG atau SVG).', en: 'Square image, at least 512 × 512 px.' } } },
      ],
    },
    {
      type: 'collapsible',
      label: { id: 'Kontak', en: 'Contact' },
      fields: [
        { name: 'email', label: { id: 'Email', en: 'Email' }, type: 'email', admin: { description: { id: 'Email resmi studio yang tampil di footer.', en: 'The studio email shown in the footer.' } } },
        {
          name: 'whatsapp',
          label: { id: 'Nomor WhatsApp', en: 'WhatsApp number' },
          type: 'text',
          maxLength: 24,
          validate: (value: unknown) => !value || Boolean(normalizeWhatsApp(String(value))) || 'Nomor belum benar. Contoh: 0811 1003 8368 atau +62 811 1003 8368.',
          // Saved in one format, whatever was typed: 0811…, 62811… and
          // +62 811-… all become +62 811 1003 8368.
          hooks: { beforeChange: [({ value }) => (typeof value === 'string' && normalizeWhatsApp(value) ? formatWhatsAppDisplay(normalizeWhatsApp(value) as string) : value)] },
          admin: { description: { id: 'Boleh diketik 0811 1003 8368, 62811… atau +62 811…; disimpan dan tampil di website sebagai +62 811 1003 8368.', en: 'Any spelling; saved and shown as +62 811 1003 8368.' } },
        },
      ],
    },
    {
      name: 'socials',
      label: { id: 'Media sosial', en: 'Social accounts' },
      labels: { singular: { id: 'Akun', en: 'Account' }, plural: { id: 'Akun', en: 'Accounts' } },
      type: 'array',
      maxRows: socialPlatforms.length,
      admin: { description: { id: 'Hanya akun resmi PAdi yang sudah aktif.', en: 'Official, active PAdi accounts only.' }, components: { RowLabel: '@/components/content-panel/row-label#TitleRowLabel' } },
      fields: [
        { name: 'platform', label: { id: 'Platform', en: 'Platform' }, type: 'select', required: true, options: socialPlatforms.map((value) => ({ value, label: socialLabels[value] })) },
        { name: 'url', label: { id: 'Alamat profil', en: 'Profile URL' }, type: 'text', required: true, maxLength: 200, validate: (value: unknown) => /^https:\/\/[^\s]+$/.test(String(value ?? '')) || 'Awali dengan https://' },
      ],
    },
  ],
}
