import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { id } from '@payloadcms/translations/languages/id'
import { Media } from './collections/Media'
import { Clients } from './collections/Clients'
import { Packages } from './collections/Packages'
import { Projects } from './collections/Projects'
import { Testimonials } from './collections/Testimonials'
import { Hero } from './globals/Hero'
import { Process } from './globals/Process'
import { Services } from './globals/Services'
import { SiteSettings } from './globals/SiteSettings'
import { Studio } from './globals/Studio'
import { isCmsEnabled } from './lib/env/cms-switch'
import { Users } from './collections/Users'
import { getPayloadEnvironment, isAccessMaintenanceMode, isOfficialMigrationMode } from './lib/env/payload'
import { getObjectStorageEnvironment } from './lib/env/storage'
import { createR2StoragePlugin } from './storage/r2'

const directory = path.dirname(fileURLToPath(import.meta.url))
const env = getPayloadEnvironment()
const migrationMode = isOfficialMigrationMode()
const plugins = migrationMode || isAccessMaintenanceMode()
  ? []
  : [createR2StoragePlugin(getObjectStorageEnvironment())]

export default buildConfig({
  // C01: the content panel lives at /studio/konten and only exists where the
  // studio is switched on (CMS_ENABLED=1, never Production; A01). Sign-in,
  // accounts and permissions stay in the studio (F04/A02).
  admin: {
    disable: !isCmsEnabled(),
    importMap: { baseDir: directory, importMapFile: path.resolve(directory, 'app/(payload)/studio/konten/importMap.ts') },
    user: Users.slug,
    theme: 'all',
    avatar: 'default', // No Gravatar: no third-party requests from the panel.
    dateFormat: 'd MMM yyyy, HH.mm',
    meta: { titleSuffix: ' · Konten PAdi Studio', robots: 'noindex, nofollow' },
    components: {
      graphics: {
        Logo: '@/components/content-panel/brand#ContentPanelLogo',
        Icon: '@/components/content-panel/brand#ContentPanelIcon',
      },
      // The studio shell (sidebar, theme, account menu) replaces Payload's
      // navigation, and a studio-style overview replaces its dashboard.
      Nav: '@/components/content-panel/shell#ContentPanelNav',
      views: { dashboard: { Component: '@/components/content-panel/dashboard#ContentDashboard' } },
    },
  },
  routes: { admin: '/studio/konten', api: '/api' },
  // Indonesian interface for Adi and Poetrie; content itself stays bilingual (localization).
  i18n: {
    supportedLanguages: { id },
    fallbackLanguage: 'id',
    // Clearer wording for editors: the switch picks which language version is edited.
    translations: { id: { general: { locale: 'Bahasa yang diedit', locales: 'Bahasa', localeToPublish: 'Bahasa yang diterbitkan', dashboard: 'Ringkasan konten', fallbackToDefaultLocale: 'Pakai isi versi Indonesia', noResultsFound: 'Belum ada isi.', noResultsDescription: 'Belum ada yang dibuat, atau tidak ada yang cocok dengan pencarian dan filter di atas.', untitled: 'Belum berjudul', selectValue: 'Pilih salah satu' } } },
  },
  localization: {
    locales: [
      { code: 'id', label: 'Indonesia' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'id',
    fallback: true,
  },
  collections: [Users, Media, Projects, Clients, Testimonials, Packages],
  globals: [Hero, Services, Process, Studio, SiteSettings],
  plugins,
  // M01: image resizing and smaller WebP versions of uploads.
  sharp,
  secret: env.PAYLOAD_SECRET,
  serverURL: env.APP_URL,
  graphQL: { disable: true },
  telemetry: false,
  db: postgresAdapter({
    migrationDir: path.resolve(directory, 'migrations'),
    pool: { connectionString: env.DATABASE_URL },
    push: false,
    disableCreateDatabase: true,
  }),
  typescript: { autoGenerate: false, outputFile: path.resolve(directory, 'payload-types.ts') },
})
