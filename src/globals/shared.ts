import type { Field, GlobalConfig } from 'payload'
import type { ContentLocale } from '../content/contracts/content-service'
import { allow } from '../server/access/payload-access'
import { guardPublish, revalidateHomepage } from '../server/access/content-access'

// Shared rules for website content globals (C01/C02): drafts and versions,
// content.read to read directly (the site reads the published version on the
// server), content.write to save drafts, content.publish to publish.
export const contentGlobalBase = {
  admin: { group: { id: 'Konten website', en: 'Website content' }, hideAPIURL: true },
  versions: { drafts: true, max: 25 },
  access: {
    read: allow('content.read'),
    readVersions: allow('content.read'),
    update: allow('content.write'),
  },
  hooks: { beforeChange: [guardPublish], afterChange: [revalidateHomepage] },
} satisfies Partial<GlobalConfig>

export const localeOf = (value: unknown): ContentLocale => (value === 'en' ? 'en' : 'id')

/** Approved copy (PRD) as the starting value of a localized field. */
export const startWith = <T>(pick: (locale: ContentLocale) => T) => ({ locale }: { locale?: string }) => pick(localeOf(locale))

/** T01 translation button for a global or collection form. */
export const translateAssist = (entity: string): Field => ({
  name: 'translateAssist',
  type: 'ui',
  admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity } } } },
})

export const sectionHeading = (copy: (locale: ContentLocale) => { kicker: string; heading: string }): Field[] => [
  {
    name: 'kicker',
    label: { id: 'Teks kecil di atas judul bagian', en: 'Small text above the section heading' },
    type: 'text',
    localized: true,
    maxLength: 40,
    defaultValue: startWith((locale) => copy(locale).kicker),
  },
  {
    name: 'heading',
    label: { id: 'Judul bagian', en: 'Section heading' },
    type: 'text',
    localized: true,
    required: true,
    maxLength: 80,
    defaultValue: startWith((locale) => copy(locale).heading),
  },
]
