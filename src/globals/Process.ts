import type { Field, GlobalConfig } from 'payload'
import { processSection } from '../content/adapters/static/homepage'
import type { ProcessStepKey } from '../content/contracts/homepage'
import { contentGlobalBase, sectionHeading, startWith, translateAssist } from './shared'
import { previewLink, previewLocale } from '../lib/preview-path'

// PRD 08 How We Work (C02a): five fixed steps; titles and descriptions are
// editable per language.
export const stepFields = {
  discover: 'discover',
  auditStrategy: 'audit-strategy',
  createExecute: 'create-execute',
  reviewRefine: 'review-refine',
  deliverGrow: 'deliver-grow',
} as const satisfies Record<string, ProcessStepKey>

const step = (name: keyof typeof stepFields, number: number): Field => {
  const copy = (locale: 'id' | 'en') => processSection[locale].steps.find((item) => item.key === stepFields[name])!
  return {
    name,
    label: { id: `Langkah ${number}`, en: `Step ${number}` },
    type: 'group',
    fields: [
      { name: 'title', label: { id: 'Judul langkah', en: 'Step title' }, type: 'text', localized: true, required: true, maxLength: 60, defaultValue: startWith((locale) => copy(locale).title) },
      { name: 'description', label: { id: 'Penjelasan', en: 'Description' }, type: 'textarea', localized: true, required: true, maxLength: 240, defaultValue: startWith((locale) => copy(locale).description) },
    ],
  }
}

export const Process: GlobalConfig = {
  ...contentGlobalBase,
  slug: 'process',
  label: { id: 'Alur kerja', en: 'Process' },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (_doc, { locale }) => previewLink(`/${previewLocale(locale)}#how-we-work`),
    ...contentGlobalBase.admin,
    description: {
      id: 'Bagian "Cara Kami Bekerja" di beranda: lima langkah kerja PAdi yang selalu terlihat. Jumlah langkah tetap lima; judul dan penjelasannya bisa diubah.',
      en: 'The homepage "How We Work" section: five fixed steps.',
    },
  },
  fields: [
    translateAssist('process'),
    ...sectionHeading((locale) => processSection[locale]),
    step('discover', 1),
    step('auditStrategy', 2),
    step('createExecute', 3),
    step('reviewRefine', 4),
    step('deliverGrow', 5),
  ],
}
