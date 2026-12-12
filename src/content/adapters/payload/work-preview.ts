import type { ContentLocale } from '../../contracts/content-service'
import type { WorkDetail } from '../../contracts/work'
import type { MediaDoc } from './homepage-mapping'
import { mapWorkDetail } from './work-mapping'

// P07 live preview (Adi, 2026-12-10): the unsaved Karya form, as the studio
// sends it on every change, turned into what the site will show plus plain
// notes on what is missing (like an ad tool's review box). Pure: the route
// handler loads the media and client and passes them in.

type Doc = Record<string, unknown>

export interface PreviewNote {
  /** `error`: the site will not show it (or publishing fails); `tip`: shown, but worth a look. */
  level: 'error' | 'tip'
  text: string
}

export interface WorkPreview {
  /** Null while the form is too empty to draw a card (no title or poster). */
  project: WorkDetail | null
  featured: boolean
  notes: PreviewNote[]
}

/** The id of an upload or relationship value (a bare id or a loaded document). */
export function relationId(value: unknown): string | number | null {
  if (typeof value === 'number' || (typeof value === 'string' && value)) return value
  if (value && typeof value === 'object' && 'id' in value) return relationId((value as { id?: unknown }).id)
  return null
}

/** Every media id the form refers to (poster, video, gallery), without repeats. */
export function previewMediaIds(data: Doc): Array<string | number> {
  const gallery = Array.isArray(data.gallery) ? data.gallery.map((entry) => relationId((entry as Doc | null)?.media)) : []
  return [...new Set([relationId(data.poster), relationId(data.video), ...gallery].filter((id): id is string | number => id !== null))]
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export function buildWorkPreview(data: Doc, media: Map<string, MediaDoc>, client: { chosen: boolean; name?: string }, locale: ContentLocale): WorkPreview {
  const resolve = (value: unknown) => {
    const id = relationId(value)
    return id === null ? undefined : media.get(String(id))
  }
  const poster = resolve(data.poster)
  const title = text(data.title)
  const doc: Doc = {
    ...data,
    id: data.id ?? 'preview',
    slug: text(data.slug) || 'pratinjau',
    poster,
    video: resolve(data.video),
    gallery: (Array.isArray(data.gallery) ? data.gallery : []).map((entry) => ({ ...(entry as Doc), media: resolve((entry as Doc | null)?.media) })),
    client: client.name ? { name: client.name } : undefined,
  }
  const project = mapWorkDetail(doc, locale)

  const notes: PreviewNote[] = []
  if (!title) notes.push(locale === 'en' ? { level: 'tip', text: 'Judul English belum diisi: versi English situs memakai judul Indonesia. Isi sendiri atau tekan "Isi dari versi Indonesia (DeepL)".' } : { level: 'error', text: 'Judul belum diisi.' })
  // P08: a video alone is enough; a picture is needed only without one.
  const hasVideo = Boolean(resolve(data.video))
  if (!relationId(data.poster) && !relationId(data.video)) notes.push({ level: 'error', text: 'Unggah videonya, atau gambarnya bila karya ini foto/desain: karya belum bisa dipublikasikan.' })
  else if (relationId(data.poster) && !poster) notes.push({ level: 'error', text: 'Gambar sampul tidak ditemukan; pilih ulang gambarnya.' })
  else if (relationId(data.video) && !hasVideo && !poster) notes.push({ level: 'error', text: 'Video tidak ditemukan; pilih ulang videonya.' })
  else if (poster && !text(poster.alt?.indonesia)) notes.push({ level: 'tip', text: 'Gambar belum punya teks alternatif (dibaca pembaca layar dan Google).' })
  if (!Array.isArray(data.services) || data.services.length === 0) notes.push({ level: 'error', text: 'Pilih minimal satu Layanan: tampil sebagai label kartu dan filter di Portofolio.' })
  if (title && !text(data.summary)) notes.push({ level: 'tip', text: 'Ringkasan masih kosong: halaman karya tampil tanpa kalimat pembuka.' })
  if (data.template === 'case' && project && project.caseStudy.length === 0) notes.push({ level: 'tip', text: 'Tampilan Case Study dipilih, tetapi isian Studi kasus masih kosong.' })
  if (client.chosen && !client.name) notes.push({ level: 'tip', text: 'Nama klien belum tampil: izin logonya belum Disetujui atau kliennya belum dipublikasikan.' })
  return { project, featured: data.featured === true, notes }
}
