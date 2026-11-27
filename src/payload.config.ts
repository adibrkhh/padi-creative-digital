import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { id } from '@payloadcms/translations/languages/id'
import { lexicalEditor, BlockquoteFeature, BoldFeature, FixedToolbarFeature, HeadingFeature, HorizontalRuleFeature, InlineToolbarFeature, ItalicFeature, LinkFeature, OrderedListFeature, ParagraphFeature, UnderlineFeature, UnorderedListFeature, UploadFeature } from '@payloadcms/richtext-lexical'
import { ArticleCategories } from './collections/ArticleCategories'
import { Articles } from './collections/Articles'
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
    translations: { id: { general: { locale: 'Bahasa yang diedit', locales: 'Bahasa', localeToPublish: 'Bahasa yang diterbitkan', dashboard: 'Ringkasan konten', fallbackToDefaultLocale: 'Pakai isi versi Indonesia', noResultsFound: 'Belum ada isi.', noResultsDescription: 'Belum ada yang dibuat, atau tidak ada yang cocok dengan pencarian dan filter di atas.', untitled: 'Belum berjudul', selectValue: 'Pilih salah satu' },
      // The rich-text editor (C03b) ships no Indonesian labels: provide them.
      lexical: {
        general: { placeholder: 'Mulai menulis, atau ketik / untuk perintah…', slashMenuBasicGroupLabel: 'Dasar', slashMenuListGroupLabel: 'Daftar', toolbarItemsActive: '{{count}} aktif' },
        paragraph: { label: 'Paragraf', label2: 'Teks biasa' },
        heading: { label: 'Subjudul {{headingLevel}}' },
        blockquote: { label: 'Kutipan' },
        orderedList: { label: 'Daftar bernomor' },
        unorderedList: { label: 'Daftar berpoin' },
        checklist: { label: 'Daftar centang' },
        link: { label: 'Tautan', loadingWithEllipsis: 'Memuat…' },
        upload: { label: 'Gambar dari Media' },
        relationship: { label: 'Tautan ke konten' },
        horizontalRule: { label: 'Garis pemisah' },
        indent: { decreaseLabel: 'Kurangi indentasi', increaseLabel: 'Tambah indentasi' },
        align: { alignCenterLabel: 'Rata tengah', alignJustifyLabel: 'Rata kanan-kiri', alignLeftLabel: 'Rata kiri', alignRightLabel: 'Rata kanan' },
        blocks: { label: 'Blok', inlineBlocks: { create: 'Buat {{label}}', edit: 'Ubah {{label}}', label: 'Blok sebaris', remove: 'Hapus {{label}}' } },
        textState: { defaultStyle: 'Gaya bawaan' },
      },
    } },
  },
  localization: {
    locales: [
      { code: 'id', label: 'Indonesia' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'id',
    fallback: true,
  },
  collections: [Users, Media, Projects, Clients, Testimonials, Packages, Articles, ArticleCategories],
  // C03b: article body editor with a short, editorial set of tools
  // (subheadings, emphasis, lists, quotes, links, images from Media).
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
      BoldFeature(),
      ItalicFeature(),
      UnderlineFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      LinkFeature({ enabledCollections: ['articles', 'projects'] }),
      UploadFeature({ collections: { media: { fields: [] } } }),
      HorizontalRuleFeature(),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),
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
