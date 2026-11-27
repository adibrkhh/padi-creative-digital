import type { Field, GlobalConfig } from 'payload'
import { studioCopy } from '../content/adapters/static/homepage'
import { contentGlobalBase, sectionHeading, startWith, translateAssist } from './shared'
import { previewLink, previewLocale } from '../lib/preview-path'

// PRD 06 The Studio (C02a): introduction, the two people and an authentic
// portrait. Poetrie is presented as Creative Partner only (PRD 06).
const person = (name: 'adi' | 'poetrie', label: string): Field => {
  const copy = (locale: 'id' | 'en') => studioCopy[locale].people.find((item) => item.key === name)!
  return {
    name,
    label,
    type: 'group',
    fields: [
      { name: 'name', label: { id: 'Nama tampilan', en: 'Display name' }, type: 'text', required: true, maxLength: 40, defaultValue: copy('id').name },
      {
        name: 'role',
        label: { id: 'Jabatan', en: 'Role' },
        type: 'text',
        required: true,
        maxLength: 60,
        defaultValue: copy('id').role,
        admin: { description: { id: 'Dalam bahasa Inggris untuk kedua bahasa (keputusan PRD 06).', en: 'English in both languages (PRD 06).' } },
      },
      { name: 'description', label: { id: 'Deskripsi peran', en: 'Role description' }, type: 'textarea', localized: true, required: true, maxLength: 200, defaultValue: startWith((locale) => copy(locale).description) },
    ],
  }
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
      id: 'Bagian "Kenali Studio Kami" di beranda: perkenalan PAdi, Adi dan Poetrie, serta foto asli berdua. Gunakan foto asli, bukan foto stok.',
      en: 'The homepage "The Studio" section: introduction, the two founders and their authentic portrait.',
    },
  },
  fields: [
    translateAssist('studio'),
    ...sectionHeading((locale) => studioCopy[locale]),
    { name: 'intro1', label: { id: 'Paragraf perkenalan 1', en: 'Introduction paragraph 1' }, type: 'textarea', localized: true, required: true, maxLength: 400, defaultValue: startWith((locale) => studioCopy[locale].paragraphs[0]) },
    { name: 'intro2', label: { id: 'Paragraf perkenalan 2', en: 'Introduction paragraph 2' }, type: 'textarea', localized: true, maxLength: 400, defaultValue: startWith((locale) => studioCopy[locale].paragraphs[1] ?? '') },
    person('adi', 'Adi'),
    person('poetrie', 'Poetrie'),
    {
      name: 'portrait',
      label: { id: 'Foto Adi & Poetrie', en: 'Portrait of Adi & Poetrie' },
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: { id: 'Foto asli berdua (bukan foto stok). Isi teks alternatif di Media. Selama kosong, foto tidak tampil.', en: 'An authentic photo of both. Hidden while empty.' } },
    },
  ],
}
