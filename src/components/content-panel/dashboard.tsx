import Link from 'next/link'
import type { Payload } from 'payload'
import { can } from '@/domain/access'
import { HelpLink } from '@/components/studio/help-link'
import { StudioIcon } from '@/components/studio/icons'
import { currentSubject } from '@/server/studio/runtime'

// Content overview (C01), in place of Payload's default dashboard: the same
// page header and cards as the studio, with what is on the site and what is
// still a draft. Counts only; the panel itself still enforces access.
const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

export async function ContentDashboard({ payload }: { payload: Payload }) {
  const subject = await currentSubject(payload)
  if (!subject || !can(subject, 'content.read')) return null
  const canWrite = can(subject, 'content.write')
  const canPublish = can(subject, 'content.publish')
  const count = async (collection: 'projects' | 'media', where?: Record<string, unknown>) =>
    (await payload.count({ collection, where: where as never, overrideAccess: true })).totalDocs
  const [hero, published, drafts, featured, media] = await Promise.all([
    payload.findGlobal({ slug: 'hero', draft: true, depth: 0, overrideAccess: true }),
    count('projects', { _status: { equals: 'published' } }),
    count('projects', { _status: { equals: 'draft' } }),
    count('projects', { and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }] }),
    count('media'),
  ])
  const heroStatus = (hero as { _status?: string })._status === 'published' ? 'Terbit' : 'Draf'
  const heroUpdated = (hero as { updatedAt?: string }).updatedAt

  return (
    <div className="padi-panel-page">
      <header className="studio-page-header">
        <p className="studio-kicker">Konten website</p>
        <h1>Ringkasan konten</h1>
        <p className="studio-muted">
          Ubah isi website, simpan sebagai draf, lalu terbitkan. {canPublish ? 'Anda bisa menerbitkan perubahan.' : 'Perubahan Anda disimpan sebagai draf dan diterbitkan oleh admin.'}
        </p>
        <HelpLink section="konten" />
      </header>

      <section className="padi-panel-cards" aria-label="Bagian konten">
        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="hero" />
            <h2 className="studio-card-title">Hero beranda</h2>
            <span className={`studio-badge${heroStatus === 'Draf' ? ' is-warning' : ''}`}>{heroStatus}</span>
          </div>
          <p className="studio-muted">Judul, deskripsi, dua tombol, dan media di bagian paling atas beranda.</p>
          <p className="studio-muted">{heroUpdated ? `Terakhir diubah ${dateFormat.format(new Date(heroUpdated))}` : 'Belum pernah diubah.'}</p>
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/globals/hero">{canWrite ? 'Ubah hero' : 'Lihat hero'}</Link>
          </div>
        </article>

        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="works" />
            <h2 className="studio-card-title">Karya</h2>
          </div>
          <p className="studio-muted">Portofolio. Karya terbit dan bertanda Unggulan tampil di beranda (maksimal 6).</p>
          <dl className="padi-panel-figures">
            <div><dt>Terbit</dt><dd>{published}</dd></div>
            <div><dt>Draf</dt><dd>{drafts}</dd></div>
            <div><dt>Di beranda</dt><dd>{Math.min(featured, 6)}</dd></div>
          </dl>
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/collections/projects">Buka karya</Link>
            {canWrite ? <Link className="studio-button secondary" href="/studio/konten/collections/projects/create">+ Karya baru</Link> : null}
          </div>
        </article>

        <article className="studio-card padi-panel-card">
          <div className="padi-panel-card-head">
            <StudioIcon name="media" />
            <h2 className="studio-card-title">Media</h2>
          </div>
          <p className="studio-muted">Gambar dan video untuk hero dan karya. Isi teks alternatif dua bahasa.</p>
          <dl className="padi-panel-figures">
            <div><dt>File</dt><dd>{media}</dd></div>
          </dl>
          <div className="studio-row">
            <Link className="studio-button" href="/studio/konten/collections/media">Buka media</Link>
            {canWrite ? <Link className="studio-button secondary" href="/studio/konten/collections/media/create">+ Unggah</Link> : null}
          </div>
        </article>
      </section>
    </div>
  )
}
