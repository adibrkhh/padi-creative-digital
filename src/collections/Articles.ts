import type { CollectionBeforeChangeHook, CollectionConfig, PayloadRequest } from 'payload'
import { ValidationError } from 'payload'
import { allow } from '../server/access/payload-access'
import { guardPublish, readPublishedOrDrafts, revalidateHomepage } from '../server/access/content-access'
import { articleReadyToPublish, type ArticleDraft } from '../domain/content/article'
import { previewLink, previewLocale } from '../lib/preview-path'
import { datePickerAdmin } from '../components/content-panel/date-picker'
import { returnAfterCreate } from './return-after-create'

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * PRD 10/12 (C03b): an article is published only after a person reviewed the
 * Indonesian version (title, excerpt, body, cover, category all present).
 * The English version appears on /en only once it is filled and its own
 * "reviewed" box is ticked; machine translation never ticks it.
 */
const requireReviewedToPublish: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  if ((data as { _status?: string } | undefined)?._status !== 'published') return data
  const locale = req.locale === 'en' ? 'en' : 'id'
  // S01: publishing the Indonesian version is the person's review.
  if (locale === 'id' && data) data.reviewed = true
  let indonesian: ArticleDraft = { ...(originalDoc ?? {}), ...(data ?? {}) } as ArticleDraft
  if (locale !== 'id') {
    // Saving the English version: check the saved Indonesian one (read on
    // its own: passing req would apply the English locale of this request).
    const id = (originalDoc as { id?: number | string } | undefined)?.id
    const saved = id === undefined ? null : await req.payload.findByID({ collection: 'articles', id, locale: 'id', fallbackLocale: false, draft: true, depth: 0, overrideAccess: true }).catch(() => null)
    indonesian = { ...(saved ?? {}), cover: data?.cover ?? saved?.cover, category: data?.category ?? saved?.category } as ArticleDraft
  }
  const problems = articleReadyToPublish(indonesian)
  if (problems.length) {
    throw new ValidationError({ errors: problems.map((problem) => ({ path: problem.path, message: problem.message })) }, req.t)
  }
  // First publication sets the date shown on the article (editable later).
  if (data && !data.publishedAt && !(originalDoc as { publishedAt?: string } | undefined)?.publishedAt) data.publishedAt = new Date().toISOString()
  return data
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: { id: 'Artikel', en: 'Article' }, plural: { id: 'Artikel', en: 'Articles' } },
  admin: {
    // C04: "Pratinjau" opens the page with this draft (editors only).
    preview: (doc, { locale }) => (typeof doc?.slug === 'string' && doc.slug ? previewLink(`/${previewLocale(locale)}/insights/${doc.slug}`) : null),
    hideAPIURL: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'featured', 'publishedAt', '_status'],
    group: { id: 'Konten website', en: 'Website content' },
    description: {
      id: 'Artikel blog PAdi dalam dua bahasa. Tulis versi Indonesia lalu Publikasikan. Versi English tampil di /en setelah diisi dan dicentang "sudah dibaca ulang"; hasil DeepL hanya draf. Artikel yang dicentang Unggulan tampil di bagian Artikel Terbaru beranda (maksimal 4, seret untuk urutan; yang teratas jadi artikel utama).',
      en: 'Bilingual articles. Publishing needs a reviewed Indonesian version; English shows on /en once filled and reviewed. Featured articles (up to 4, drag to order) appear on the homepage.',
    },
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: readPublishedOrDrafts,
    readVersions: allow('content.read'),
    create: allow('content.write'),
    update: allow('content.write'),
    delete: allow('content.publish'),
  },
  hooks: { beforeChange: [guardPublish, requireReviewedToPublish], afterChange: [revalidateHomepage], afterDelete: [revalidateHomepage as never] },
  // Drag and drop in the list sets the homepage featured order.
  orderable: true,
  defaultSort: '-publishedAt',
  fields: [
    returnAfterCreate(true),
    { name: 'translateAssist', type: 'ui', admin: { components: { Field: { path: '@/components/content-panel/translate-assist#TranslateAssist', clientProps: { entity: 'articles' } } } } },
    { name: 'title', label: { id: 'Judul', en: 'Title' }, type: 'text', localized: true, required: true, maxLength: 140 },
    {
      name: 'excerpt',
      label: { id: 'Ringkasan', en: 'Excerpt' },
      type: 'textarea',
      localized: true,
      maxLength: 280,
      admin: { description: { id: 'Satu-dua kalimat untuk kartu artikel dan hasil pencarian Google.', en: 'One or two sentences for cards and search results.' } },
    },
    {
      name: 'cover',
      label: { id: 'Gambar sampul', en: 'Cover image' },
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: { id: 'Gambar mendatar (16:10) dengan objek di tengah; teks alternatif diambil dari Media.', en: 'Landscape (16:10), subject centred; alt text comes from Media.' } },
    },
    {
      name: 'body',
      label: { id: 'Isi artikel', en: 'Body' },
      type: 'richText',
      localized: true,
      admin: { description: { id: 'Gunakan Subjudul (H2/H3) untuk membagi bagian. Gambar di dalam artikel diambil dari Media dan butuh teks alternatif.', en: 'Use H2/H3 subheadings; inline images come from Media.' } },
    },
    {
      name: 'seo',
      label: { id: 'SEO (opsional)', en: 'SEO (optional)' },
      type: 'group',
      admin: { description: { id: 'Kosongkan untuk memakai judul dan ringkasan.', en: 'Leave empty to use the title and excerpt.' } },
      fields: [
        { name: 'title', label: { id: 'Judul di Google', en: 'Search title' }, type: 'text', localized: true, maxLength: 70 },
        { name: 'description', label: { id: 'Deskripsi di Google', en: 'Search description' }, type: 'textarea', localized: true, maxLength: 160 },
      ],
    },
    {
      name: 'reviewed',
      label: { id: 'Versi English sudah dibaca ulang', en: 'English version read in full' },
      type: 'checkbox',
      localized: true,
      defaultValue: false,
      // Indonesian: set by publishing (hidden); English: ticked by a person.
      admin: { position: 'sidebar', components: { Field: '@/components/content-panel/reviewed-field#ReviewedField' }, description: { id: 'Centang setelah membaca ulang hasil terjemahan. Versi English baru tampil di /en jika dicentang.', en: 'Tick after reading the translation in full; English shows on /en only then.' } },
    },
    {
      name: 'slug',
      label: { id: 'Alamat halaman (slug)', en: 'Slug' },
      type: 'text',
      localized: true,
      required: true,
      index: true,
      maxLength: 90,
      admin: { position: 'sidebar', components: { Field: { path: '@/components/content-panel/slug-field#SlugField', clientProps: { from: 'title', max: 90 } } }, description: { id: 'Terisi otomatis dari judul; tidak perlu diubah.', en: 'Filled from the title (per language); lowercase and hyphens.' } },
      // Unique within each language (PRD 15), checked on the server.
      validate: async (value: unknown, { req, id }: { req: PayloadRequest; id?: number | string }) => {
        if (!(typeof value === 'string' && slugPattern.test(value))) return 'Gunakan huruf kecil, angka, dan tanda hubung.'
        if (!req?.payload) return true
        const taken = await req.payload.find({
          collection: 'articles',
          locale: req.locale === 'en' ? 'en' : 'id',
          draft: true,
          depth: 0,
          limit: 1,
          pagination: false,
          overrideAccess: true,
          where: { and: [{ slug: { equals: value } }, ...(id === undefined ? [] : [{ id: { not_equals: id } }])] },
          req,
        }).catch(() => null)
        return taken?.docs.length ? 'Alamat ini sudah dipakai artikel lain dalam bahasa ini.' : true
      },
    },
    { name: 'category', label: { id: 'Kategori', en: 'Category' }, type: 'relationship', relationTo: 'article-categories', admin: { position: 'sidebar' } },
    // S01: starts with the signed-in person's name.
    { name: 'author', label: { id: 'Penulis', en: 'Author' }, type: 'text', maxLength: 80, defaultValue: ({ user }: { user?: { name?: unknown } | null }) => (typeof user?.name === 'string' ? user.name : undefined), admin: { position: 'sidebar', description: { id: 'Terisi nama Anda; ubah bila penulisnya orang lain.', en: 'Your name by default.' } } },
    {
      name: 'publishedAt',
      label: { id: 'Tanggal terbit', en: 'Publication date' },
      type: 'date',
      admin: { position: 'sidebar', date: datePickerAdmin, description: { id: 'Terisi otomatis saat pertama terbit.', en: 'Set on first publication.' } },
    },
    { name: 'featured', label: { id: 'Unggulan di beranda', en: 'Featured on homepage' }, type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}
